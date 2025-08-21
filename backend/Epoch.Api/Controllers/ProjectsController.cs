using Epoch.Api.Data;
using Epoch.Api.DTOs;
using Epoch.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

// Use alias to resolve the ambiguity between Epoch.Api.Models.TaskStatus and System.Threading.Tasks.TaskStatus
using TaskItemStatus = Epoch.Api.Models.TaskStatus;

namespace Epoch.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProjectsController : ControllerBase
{
    private readonly DataContext _db;

    public ProjectsController(DataContext db)
    {
        _db = db;
    }

    // GET: api/projects
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProjectDto>>> GetProjects()
    {
        var currentUserId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;
        
        // Managers can see all projects
        // Developers can only see projects they're assigned to
        IQueryable<Project> query;
        
        if (currentUserRole == Role.Manager.ToString())
        {
            query = _db.Projects;
        }
        else
        {
            query = _db.ProjectUsers
                .Where(pu => pu.UserId == currentUserId)
                .Select(pu => pu.Project);
        }

        var projects = await query
            .Select(p => new ProjectDto
            {
                Id = p.Id,
                Name = p.Name,
                Description = p.Description,
                CreatedAt = p.CreatedAt,
                CreatedById = p.CreatedById,
                CreatedByUsername = p.CreatedBy.Username,
                DeveloperCount = p.ProjectUsers.Count,
                TaskCount = p.Tasks.Count,
                CompletedTaskCount = p.Tasks.Count(t => t.Status == TaskItemStatus.Done)
            })
            .ToListAsync();

        return Ok(projects);
    }

    // GET: api/projects/5
    [HttpGet("{id}")]
    public async Task<ActionResult<ProjectDetailDto>> GetProject(int id)
    {
        var currentUserId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;

        var project = await _db.Projects
            .Include(p => p.CreatedBy)
            .Include(p => p.ProjectUsers)
                .ThenInclude(pu => pu.User)
            .Include(p => p.Tasks)
                .ThenInclude(t => t.CreatedBy)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (project == null)
        {
            return NotFound();
        }

        // Check access permissions
        if (currentUserRole != Role.Manager.ToString() && 
            !project.ProjectUsers.Any(pu => pu.UserId == currentUserId))
        {
            return Forbid();
        }

        var projectDetail = new ProjectDetailDto
        {
            Id = project.Id,
            Name = project.Name,
            Description = project.Description,
            CreatedAt = project.CreatedAt,
            CreatedById = project.CreatedById,
            CreatedByUsername = project.CreatedBy.Username,
            Developers = project.ProjectUsers
                .Select(pu => new ProjectUserDto
                {
                    Id = pu.Id,
                    UserId = pu.UserId,
                    Username = pu.User.Username,
                    Role = pu.User.Role.ToString(),
                    AssignedAt = pu.AssignedAt,
                    TaskCount = project.Tasks.Count(t => t.CreatedById == pu.UserId),
                    CompletedTaskCount = project.Tasks.Count(t => t.CreatedById == pu.UserId && t.Status == TaskItemStatus.Done)
                })
                .ToList(),
            Tasks = project.Tasks
                .Select(t => new TaskDto
                {
                    Id = t.Id,
                    Title = t.Title,
                    Description = t.Description,
                    Date = t.Date,
                    StartTime = t.StartTime,
                    EndTime = t.EndTime,
                    Duration = t.Duration,
                    CreatedById = t.CreatedById,
                    CreatedByUsername = t.CreatedBy.Username,
                    ProjectId = project.Id,
                    ProjectName = project.Name,
                    Status = t.Status
                })
                .ToList()
        };

        return Ok(projectDetail);
    }

    // POST: api/projects
    [HttpPost]
    [Authorize(Roles = "Manager")]
    public async Task<ActionResult<ProjectDto>> CreateProject(CreateProjectDto dto)
    {
        var currentUserId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

        var project = new Project
        {
            Name = dto.Name,
            Description = dto.Description,
            CreatedById = currentUserId,
            CreatedAt = DateTime.UtcNow
        };

        _db.Projects.Add(project);
        await _db.SaveChangesAsync();

        // If developer IDs were provided, assign them to the project
        if (dto.DeveloperIds != null && dto.DeveloperIds.Any())
        {
            // Get valid developer IDs (only users with Developer role)
            var validDeveloperIds = await _db.Users
                .Where(u => dto.DeveloperIds.Contains(u.Id) && u.Role == Role.Developer)
                .Select(u => u.Id)
                .ToListAsync();

            foreach (var developerId in validDeveloperIds)
            {
                var projectUser = new ProjectUser
                {
                    ProjectId = project.Id,
                    UserId = developerId,
                    AssignedAt = DateTime.UtcNow
                };
                _db.ProjectUsers.Add(projectUser);
            }

            await _db.SaveChangesAsync();
        }

        // Get the created project with developer count
        var createdProject = await _db.Projects
            .Include(p => p.CreatedBy)
            .Include(p => p.ProjectUsers)
            .Where(p => p.Id == project.Id)
            .Select(p => new ProjectDto
            {
                Id = p.Id,
                Name = p.Name,
                Description = p.Description,
                CreatedAt = p.CreatedAt,
                CreatedById = p.CreatedById,
                CreatedByUsername = p.CreatedBy.Username,
                DeveloperCount = p.ProjectUsers.Count,
                TaskCount = 0,
                CompletedTaskCount = 0
            })
            .FirstOrDefaultAsync();

        return CreatedAtAction(nameof(GetProject), new { id = project.Id }, createdProject);
    }

    // PUT: api/projects/5
    [HttpPut("{id}")]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> UpdateProject(int id, UpdateProjectDto dto)
    {
        var project = await _db.Projects.FindAsync(id);
        if (project == null)
        {
            return NotFound();
        }

        // Update only provided fields
        if (!string.IsNullOrEmpty(dto.Name))
        {
            project.Name = dto.Name;
        }

        if (dto.Description != null) // Allow setting to empty string
        {
            project.Description = dto.Description;
        }

        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!await ProjectExists(id))
            {
                return NotFound();
            }
            else
            {
                throw;
            }
        }

        return NoContent();
    }

    // DELETE: api/projects/5
    [HttpDelete("{id}")]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> DeleteProject(int id)
    {
        var project = await _db.Projects.FindAsync(id);
        if (project == null)
        {
            return NotFound();
        }

        _db.Projects.Remove(project);
        await _db.SaveChangesAsync();

        return NoContent();
    }

    // POST: api/projects/5/developers
    [HttpPost("{id}/developers")]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> AssignDevelopers(int id, AssignDevelopersDto dto)
    {
        var project = await _db.Projects.FindAsync(id);
        if (project == null)
        {
            return NotFound();
        }

        // Get existing developer assignments
        var existingAssignments = await _db.ProjectUsers
            .Where(pu => pu.ProjectId == id)
            .Select(pu => pu.UserId)
            .ToListAsync();

        // Get valid developer IDs (only users with Developer role)
        var validDeveloperIds = await _db.Users
            .Where(u => dto.DeveloperIds.Contains(u.Id) && u.Role == Role.Developer)
            .Select(u => u.Id)
            .ToListAsync();

        // Add new assignments
        var newAssignments = validDeveloperIds
            .Except(existingAssignments)
            .Select(developerId => new ProjectUser
            {
                ProjectId = id,
                UserId = developerId,
                AssignedAt = DateTime.UtcNow
            });

        _db.ProjectUsers.AddRange(newAssignments);
        await _db.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/projects/5/developers/3
    [HttpDelete("{projectId}/developers/{userId}")]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> RemoveDeveloper(int projectId, int userId)
    {
        var projectUser = await _db.ProjectUsers
            .FirstOrDefaultAsync(pu => pu.ProjectId == projectId && pu.UserId == userId);

        if (projectUser == null)
        {
            return NotFound();
        }

        _db.ProjectUsers.Remove(projectUser);
        await _db.SaveChangesAsync();

        return NoContent();
    }

    private async Task<bool> ProjectExists(int id)
    {
        return await _db.Projects.AnyAsync(p => p.Id == id);
    }
}
