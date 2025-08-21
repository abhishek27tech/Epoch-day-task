using Epoch.Api.DTOs;
using Epoch.Api.Models;
using Epoch.Api.Repositories;
using Epoch.Api.Services;
using FluentAssertions;
using Moq;

namespace Epoch.Tests.Services;

public class TaskServiceTests
{
    private readonly Mock<ITaskRepository> _taskRepository;
    private readonly Mock<IUserRepository> _userRepository;
    private readonly ITaskService _taskService;

    public TaskServiceTests()
    {
        _taskRepository = new Mock<ITaskRepository>();
        _userRepository = new Mock<IUserRepository>();
        _taskService = new TaskService(_taskRepository.Object, _userRepository.Object);
    }

    [Fact]
    public async Task GetFilteredTasksAsync_WhenUserIsManager_ReturnsAllTasks()
    {
        // Arrange
        var filter = new TaskFilterDto
        {
            Page = 1,
            PageSize = 10
        };

        var tasks = new List<TaskItem>
        {
            new() { Id = 1, Title = "Task 1", CreatedById = 1, CreatedBy = new User { Username = "user1" } },
            new() { Id = 2, Title = "Task 2", CreatedById = 2, CreatedBy = new User { Username = "user2" } }
        };

        _taskRepository.Setup(r => r.GetFilteredAsync(
            It.IsAny<DateOnly?>(),
            It.IsAny<DateOnly?>(),
            It.IsAny<int?>(),
            It.IsAny<string>(),
            It.IsAny<string>(),
            It.IsAny<bool>(),
            It.IsAny<int>(),
            It.IsAny<int>()
        )).ReturnsAsync((tasks, tasks.Count));

        // Act
        var result = await _taskService.GetFilteredTasksAsync(filter, isManager: true, currentUserId: 1);

        // Assert
        result.Items.Should().HaveCount(2);
        result.TotalItems.Should().Be(2);
        result.CurrentPage.Should().Be(1);
        result.PageSize.Should().Be(10);
    }

    [Fact]
    public async Task GetFilteredTasksAsync_WhenUserIsDeveloper_ReturnsOnlyUsersTasks()
    {
        // Arrange
        var userId = 1;
        var filter = new TaskFilterDto
        {
            Page = 1,
            PageSize = 10
        };

        var tasks = new List<TaskItem>
        {
            new() { Id = 1, Title = "Task 1", CreatedById = userId, CreatedBy = new User { Username = "user1" } }
        };

        _taskRepository.Setup(r => r.GetFilteredAsync(
            It.IsAny<DateOnly?>(),
            It.IsAny<DateOnly?>(),
            userId,
            It.IsAny<string>(),
            It.IsAny<string>(),
            It.IsAny<bool>(),
            It.IsAny<int>(),
            It.IsAny<int>()
        )).ReturnsAsync((tasks, tasks.Count));

        // Act
        var result = await _taskService.GetFilteredTasksAsync(filter, isManager: false, currentUserId: userId);

        // Assert
        result.Items.Should().HaveCount(1);
        result.Items.Should().OnlyContain(t => t.CreatedById == userId);
    }

    [Fact]
    public async Task CreateTaskAsync_WithValidData_CreatesTask()
    {
        // Arrange
        var userId = 1;
        var createDto = new CreateTaskDto
        {
            Title = "New Task",
            Description = "Test task",
            Date = DateOnly.FromDateTime(DateTime.Today.AddDays(1)),
            StartTime = new TimeOnly(9, 0),
            EndTime = new TimeOnly(17, 0)
        };

        var expectedTask = new TaskItem
        {
            Id = 1,
            Title = createDto.Title,
            Description = createDto.Description,
            Date = createDto.Date,
            StartTime = createDto.StartTime,
            EndTime = createDto.EndTime,
            CreatedById = userId,
            CreatedBy = new User { Id = userId, Username = "user1" }
        };
        expectedTask.CalculateDuration();

        _taskRepository.Setup(r => r.CreateAsync(It.IsAny<TaskItem>()))
            .ReturnsAsync((TaskItem t) =>
            {
                t.Id = expectedTask.Id;
                t.CreatedBy = expectedTask.CreatedBy;
                return t;
            });

        _taskRepository.Setup(r => r.SaveChangesAsync())
            .ReturnsAsync(true);

        // Act
        var result = await _taskService.CreateTaskAsync(userId, createDto);

        // Assert
        result.Should().NotBeNull();
        result.Id.Should().Be(expectedTask.Id);
        result.Title.Should().Be(createDto.Title);
        result.Description.Should().Be(createDto.Description);
        result.Date.Should().Be(createDto.Date);
        result.StartTime.Should().Be(createDto.StartTime);
        result.EndTime.Should().Be(createDto.EndTime);
        result.CreatedById.Should().Be(userId);
        result.CreatedByUsername.Should().Be("user1");
        result.Duration.Should().Be(expectedTask.Duration);

        _taskRepository.Verify(r => r.CreateAsync(It.Is<TaskItem>(t =>
            t.Title == createDto.Title &&
            t.Description == createDto.Description &&
            t.Date == createDto.Date &&
            t.StartTime == createDto.StartTime &&
            t.EndTime == createDto.EndTime &&
            t.CreatedById == userId)), Times.Once);
        _taskRepository.Verify(r => r.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task UpdateTaskAsync_WhenUserIsOwner_UpdatesTask()
    {
        // Arrange
        var userId = 1;
        var taskId = 1;
        var updateDto = new UpdateTaskDto
        {
            Title = "Updated Task",
            Date = DateOnly.FromDateTime(DateTime.Today),
            StartTime = new TimeOnly(10, 0),
            EndTime = new TimeOnly(18, 0)
        };

        var existingTask = new TaskItem
        {
            Id = taskId,
            CreatedById = userId,
            CreatedBy = new User { Username = "user1" }
        };

        _taskRepository.Setup(r => r.GetByIdAsync(taskId))
            .ReturnsAsync(existingTask);
        _taskRepository.Setup(r => r.SaveChangesAsync())
            .ReturnsAsync(true);

        // Act
        var result = await _taskService.UpdateTaskAsync(taskId, userId, isManager: false, updateDto);

        // Assert
        result.Should().NotBeNull();
        result.Title.Should().Be(updateDto.Title);
        _taskRepository.Verify(r => r.UpdateAsync(It.IsAny<TaskItem>()), Times.Once);
        _taskRepository.Verify(r => r.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task DeleteTaskAsync_WhenUserIsNotOwnerAndNotManager_ThrowsException()
    {
        // Arrange
        var userId = 1;
        var taskId = 1;
        var existingTask = new TaskItem
        {
            Id = taskId,
            CreatedById = 2, // Different user
            CreatedBy = new User { Username = "user2" }
        };

        _taskRepository.Setup(r => r.GetByIdAsync(taskId))
            .ReturnsAsync(existingTask);

        // Act & Assert
        await _taskService.Invoking(s => s.DeleteTaskAsync(taskId, userId, isManager: false))
            .Should().ThrowAsync<InvalidOperationException>()
            .WithMessage("You can only delete your own tasks");
    }

    [Fact]
    public async Task GetUserDurationStatsAsync_ReturnsCorrectStats()
    {
        // Arrange
        var userId = 1;
        var date = DateOnly.FromDateTime(DateTime.Today);
        var user = new User { Id = userId, Username = "user1" };
        var tasks = new List<TaskItem>
        {
            new()
            {
                CreatedById = userId,
                Date = date,
                StartTime = new TimeOnly(9, 0),
                EndTime = new TimeOnly(12, 0)
            },
            new()
            {
                CreatedById = userId,
                Date = date,
                StartTime = new TimeOnly(13, 0),
                EndTime = new TimeOnly(17, 0)
            }
        };

        // Calculate durations
        foreach (var task in tasks)
        {
            task.CalculateDuration();
        }

        _userRepository.Setup(r => r.GetByIdAsync(userId))
            .ReturnsAsync(user);
        _taskRepository.Setup(r => r.GetUserDurationStatsAsync(userId, date))
            .ReturnsAsync(new UserDurationStatsDto
            {
                UserId = userId,
                Username = user.Username,
                Date = date,
                TotalDuration = TimeSpan.FromHours(7),
                TaskCount = 2
            });

        // Act
        var result = await _taskService.GetUserDurationStatsAsync(userId, date, isManager: true, currentUserId: 1);

        // Assert
        result.Should().NotBeNull();
        result.UserId.Should().Be(userId);
        result.TotalDuration.Should().Be(TimeSpan.FromHours(7));
        result.TaskCount.Should().Be(2);
    }
} 