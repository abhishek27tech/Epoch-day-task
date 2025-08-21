using Microsoft.AspNetCore.Authorization;

namespace Epoch.Api.Authorization;

public class RequireRoleAttribute : AuthorizeAttribute
{
    public RequireRoleAttribute(params string[] roles)
    {
        Roles = string.Join(",", roles);
    }
} 