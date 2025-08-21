using Epoch.Api.DTOs;
using FluentValidation;

namespace Epoch.Api.Validation;

public class TaskFilterDtoValidator : AbstractValidator<TaskFilterDto>
{
    private readonly string[] _allowedSortFields = { "date", "duration" };

    public TaskFilterDtoValidator()
    {
        RuleFor(x => x.Page)
            .GreaterThan(0)
            .WithMessage("Page must be greater than 0");

        RuleFor(x => x.PageSize)
            .InclusiveBetween(1, 50)
            .WithMessage("Page size must be between 1 and 50");

        RuleFor(x => x.SortBy)
            .Must(sortBy => _allowedSortFields.Contains(sortBy.ToLower()))
            .WithMessage("Sort by must be either 'date' or 'duration'");

        RuleFor(x => x.StartDate)
            .LessThanOrEqualTo(x => x.EndDate)
            .When(x => x.StartDate.HasValue && x.EndDate.HasValue)
            .WithMessage("Start date must be before or equal to end date");
    }
} 