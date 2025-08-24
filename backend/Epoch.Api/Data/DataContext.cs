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
    
    // New entities
    public DbSet<WorkingHours> WorkingHours => Set<WorkingHours>();
    public DbSet<Achievement> Achievements => Set<Achievement>();
    public DbSet<UserAchievement> UserAchievements => Set<UserAchievement>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<ChatMessage> ChatMessages => Set<ChatMessage>();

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
        
        // Configure new entities
        
        modelBuilder.Entity<WorkingHours>(entity =>
        {
            entity.HasKey(w => w.Id);
            entity.Property(w => w.Date).IsRequired();
            entity.Property(w => w.StartTime).IsRequired();
            entity.Property(w => w.EndTime).IsRequired();
            entity.Property(w => w.Duration).IsRequired();
            entity.Property(w => w.Notes).HasMaxLength(500);
            
            entity.HasOne(w => w.User)
                  .WithMany(u => u.WorkingHours)
                  .HasForeignKey(w => w.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
                  
            // Index to quickly find user's working hours by date
            entity.HasIndex(w => new { w.UserId, w.Date });
        });
        
        modelBuilder.Entity<Achievement>(entity =>
        {
            entity.HasKey(a => a.Id);
            entity.Property(a => a.Code).IsRequired().HasMaxLength(50);
            entity.Property(a => a.Name).IsRequired().HasMaxLength(100);
            entity.Property(a => a.Description).HasMaxLength(500);
            entity.Property(a => a.IconName).HasMaxLength(100);
            
            // Ensure achievement codes are unique
            entity.HasIndex(a => a.Code).IsUnique();
        });
        
        modelBuilder.Entity<UserAchievement>(entity =>
        {
            entity.HasKey(ua => ua.Id);
            entity.Property(ua => ua.EarnedAt).IsRequired();
            entity.Property(ua => ua.ProgressData).HasMaxLength(500);
            
            entity.HasOne(ua => ua.User)
                  .WithMany(u => u.Achievements)
                  .HasForeignKey(ua => ua.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
                  
            entity.HasOne(ua => ua.Achievement)
                  .WithMany(a => a.UserAchievements)
                  .HasForeignKey(ua => ua.AchievementId)
                  .OnDelete(DeleteBehavior.Cascade);
                  
            // Ensure a user can earn an achievement only once
            entity.HasIndex(ua => new { ua.UserId, ua.AchievementId }).IsUnique();
        });
        
        modelBuilder.Entity<Notification>(entity =>
        {
            entity.HasKey(n => n.Id);
            entity.Property(n => n.Title).IsRequired().HasMaxLength(100);
            entity.Property(n => n.Message).HasMaxLength(500);
            entity.Property(n => n.Type).IsRequired();
            entity.Property(n => n.IsRead).IsRequired();
            entity.Property(n => n.CreatedAt).IsRequired();
            entity.Property(n => n.Data).HasMaxLength(1000);
            
            entity.HasOne(n => n.User)
                  .WithMany(u => u.Notifications)
                  .HasForeignKey(n => n.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
                  
            // Index to quickly find unread notifications
            entity.HasIndex(n => new { n.UserId, n.IsRead });
        });
        
        modelBuilder.Entity<ChatMessage>(entity =>
        {
            entity.HasKey(m => m.Id);
            entity.Property(m => m.Content).IsRequired().HasMaxLength(2000);
            entity.Property(m => m.SentAt).IsRequired();
            entity.Property(m => m.IsRead).IsRequired();
            entity.Property(m => m.Metadata).HasMaxLength(1000);
            
            entity.HasOne(m => m.Sender)
                  .WithMany(u => u.SentMessages)
                  .HasForeignKey(m => m.SenderId)
                  .OnDelete(DeleteBehavior.Restrict);
                  
            entity.HasOne(m => m.Receiver)
                  .WithMany(u => u.ReceivedMessages)
                  .HasForeignKey(m => m.ReceiverId)
                  .OnDelete(DeleteBehavior.Restrict);
                  
            // Index for quickly finding messages between users
            entity.HasIndex(m => new { m.SenderId, m.ReceiverId, m.SentAt });
            // Index for global messages (where ReceiverId is null)
            entity.HasIndex(m => new { m.ReceiverId, m.SentAt });
        });
    }
} 