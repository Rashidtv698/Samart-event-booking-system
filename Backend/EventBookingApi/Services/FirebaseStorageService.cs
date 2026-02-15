using Firebase.Storage;
using Microsoft.AspNetCore.Http;

namespace EventBookingApi.Services
{
    public interface IFirebaseStorageService
    {
        Task<string> UploadFileAsync(IFormFile file, string folderName);
        Task DeleteFileAsync(string fileUrl);
    }

    public class FirebaseStorageService : IFirebaseStorageService
    {
        private readonly FirebaseStorage _firebaseStorage;
        private readonly string _bucket;

        public FirebaseStorageService(IConfiguration configuration)
        {
            _bucket = configuration["Firebase:StorageBucket"];
            _firebaseStorage = new FirebaseStorage(_bucket);
        }

        public async Task<string> UploadFileAsync(IFormFile file, string folderName)
        {
            if (file == null || file.Length == 0)
                throw new ArgumentException("File is empty");

            var fileName = $"{Guid.NewGuid()}_{Path.GetFileName(file.FileName)}";
            var filePath = $"{folderName}/{fileName}";

            using var stream = file.OpenReadStream();
            
            var downloadUrl = await _firebaseStorage
                .Child(filePath)
                .PutAsync(stream);

            return downloadUrl;
        }

        public async Task DeleteFileAsync(string fileUrl)
        {
            try
            {
                // Extract the file path from the URL
                var uri = new Uri(fileUrl);
                var pathParts = uri.LocalPath.Split('/');
                var filePath = string.Join("/", pathParts[^2..]); // Get last two parts

                await _firebaseStorage
                    .Child(filePath)
                    .DeleteAsync();
            }
            catch (Exception ex)
            {
                // Log error but don't throw (file might not exist)
                Console.WriteLine($"Error deleting file: {ex.Message}");
            }
        }
    }
}