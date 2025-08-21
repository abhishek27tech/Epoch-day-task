using Epoch.Api.DTOs;
using FluentValidation;

namespace Epoch.Api.Validation;

public class CreateTaskDtoValidator : AbstractValidator<CreateTaskDto>
{
    public CreateTaskDtoValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty()
            .MaximumLength(200)
            .WithMessage("Title is required and must not exceed 200 characters");

        RuleFor(x => x.Description)
            .MaximumLength(2000)
            .When(x => x.Description != null)
            .WithMessage("Description must not exceed 2000 characters");

        RuleFor(x => x.Date)
            .NotEmpty()
            .Must(date => date >= DateOnly.FromDateTime(DateTime.Today))
            .WithMessage("Date must be today or in the future");

        RuleFor(x => x.StartTime)
            .NotEmpty()
            .WithMessage("Start time is required");

        RuleFor(x => x.EndTime)
            .NotEmpty()
            .WithMessage("End time is required")
            .Must((task, endTime) => endTime > task.StartTime)
            .WithMessage("End time must be after start time");
    }
} 