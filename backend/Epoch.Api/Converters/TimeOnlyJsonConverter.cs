using System.Text.Json;
using System.Text.Json.Serialization;

namespace Epoch.Api.Converters
{
    public class TimeOnlyJsonConverter : JsonConverter<TimeOnly>
    {
        private const string TimeFormat = "HH:mm:ss";
        private const string ShortTimeFormat = "HH:mm";

        public override TimeOnly Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
        {
            if (reader.TokenType == JsonTokenType.String)
            {
                string? timeString = reader.GetString();
                
                // Try standard parsing first
                if (TimeOnly.TryParse(timeString, out TimeOnly time))
                {
                    return time;
                }
                
                // Try custom formats if standard parsing fails
                if (timeString != null)
                {
                    // Try HH:mm:ss format
                    if (DateTime.TryParseExact(timeString, TimeFormat, null, System.Globalization.DateTimeStyles.None, out DateTime dateTime))
                    {
                        return TimeOnly.FromDateTime(dateTime);
                    }
                    
                    // Try HH:mm format
                    if (DateTime.TryParseExact(timeString, ShortTimeFormat, null, System.Globalization.DateTimeStyles.None, out dateTime))
                    {
                        return TimeOnly.FromDateTime(dateTime);
                    }
                }
            }
            
            throw new JsonException($"Unable to parse TimeOnly from '{reader.GetString()}'. Expected format: {TimeFormat} or {ShortTimeFormat}");
        }

        public override void Write(Utf8JsonWriter writer, TimeOnly value, JsonSerializerOptions options)
        {
            writer.WriteStringValue(value.ToString(TimeFormat));
        }
    }
}



