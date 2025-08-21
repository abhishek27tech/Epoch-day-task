using Epoch.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Epoch.Api.Data;

public class DataContext : DbContext
{
    public DataContext(DbContextOptions<DataContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<TaskItem> TaskItems => Set<TaskItem>();
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<ProjectUser> ProjectUsers => Set<ProjectUser>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(u => u.Id);
            entity.Property(u => u.Username)
                  .IsRequired()
                  .HasMaxLength(100);
            entity.Property(u => u.PasswordHash)
                  .IsRequired()
                  .HasMaxLength(256);
            entity.Property(u => u.Role)
                  .IsRequired();
        });

        modelBuilder.Entity<TaskItem>(entity =>
        {
            entity.HasKey(t => t.Id);
            entity.Property(t => t.Title)
                  .IsRequired()
                  .HasMaxLength(200);
            entity.Property(t => t.Description)
                  .HasMaxLength(2000);
            entity.Property(t => t.Date)
                  .IsRequired();
            entity.Property(t => t.StartTime)
                  .IsRequired();
            entity.Property(t => t.EndTime)
                  .IsRequired();
            entity.Property(t => t.Duration)
                  .IsRequired();

            entity.HasOne(t => t.CreatedBy)
                  .WithMany(u => u.Tasks)
                  .HasForeignKey(t => t.CreatedById)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(t => t.Project)
                  .WithMany(p => p.Tasks)
                  .HasForeignKey(t => t.ProjectId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<Project>(entity =>
        {
            entity.HasKey(p => p.Id);
            entity.Property(p => p.Name)
                  .IsRequired()
                  .HasMaxLength(100);
            entity.Property(p => p.Description)
                  .HasMaxLength(2000);
            
            entity.HasOne(p => p.CreatedBy)
                  .WithMany(u => u.CreatedProjects)
                  .HasForeignKey(p => p.CreatedById)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<ProjectUser>(entity =>
        {
            entity.HasKey(pu => pu.Id);
            
            entity.HasOne(pu => pu.Project)
                  .WithMany(p => p.ProjectUsers)
                  .HasForeignKey(pu => pu.ProjectId)
                  .OnDelete(DeleteBehavior.Cascade);
                  
            entity.HasOne(pu => pu.User)
                  .WithMany(u => u.Projects)
                  .HasForeignKey(pu => pu.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
                  
            // Ensure a user can only be assigned to a project once
            entity.HasIndex(pu => new { pu.ProjectId, pu.UserId }).IsUnique();
        });
    }
} 