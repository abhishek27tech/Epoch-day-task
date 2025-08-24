using Epoch.Api.DTOs;

namespace Epoch.Api.Services;

public interface IChatService
{
    Task<IEnumerable<ChatMessageDto>> GetGlobalChatHistoryAsync(int limit = 50);
    Task<IEnumerable<ChatMessageDto>> GetDirectMessagesAsync(int userId, int otherUserId, int limit = 50);
    Task<ChatMessageDto> SaveMessageAsync(int senderId, SendMessageDto messageDto);
    Task MarkMessageAsReadAsync(int messageId, int userId);
    Task<string> GetUsernameAsync(int userId);
    Task<IEnumerable<UserDto>> GetOnlineUsersAsync();
}
