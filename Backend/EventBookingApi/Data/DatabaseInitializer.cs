using EventBookingApi.Models;
using Microsoft.EntityFrameworkCore;

namespace EventBookingApi.Data
{
    public static class DatabaseInitializer
    {
        public static void Initialize(ApplicationDbContext context)
        {
            try
            {
                Console.WriteLine("Starting database initialization...");

                // Check if tables exist
                var tablesExist = ManualDatabaseCreator.CheckIfTablesExist(context);
                Console.WriteLine($"Tables exist: {tablesExist}");

                if (!tablesExist)
                {
                    Console.WriteLine("Creating tables manually...");
                    ManualDatabaseCreator.CreateTablesManually(context);
                    Console.WriteLine("Tables created successfully.");
                }
                else
                {
                    Console.WriteLine("Tables already exist.");
                }

                // Check if we have any users (if not, seed data)
                if (!context.Users.Any())
                {
                    Console.WriteLine("No users found. Seeding initial data...");
                    SeedData(context);
                    Console.WriteLine("Database seeded successfully!");
                }
                else
                {
                    Console.WriteLine("Database already contains data. Skipping seeding.");
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error initializing database: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                throw;
            }
        }

        private static void SeedData(ApplicationDbContext context)
        {
            using var transaction = context.Database.BeginTransaction();
            
            try
            {
                // Create admin user
                var admin = new User
                {
                    Name = "Admin User",
                    Email = "admin@eventbooking.com",
                    PasswordHash = HashPassword("admin123"),
                    Role = "Admin",
                    Phone = "123-456-7890",
                    Address = "123 Admin St, City, State",
                    CreatedAt = DateTime.UtcNow
                };

                // Create sample provider
                var provider = new User
                {
                    Name = "John Photographer",
                    Email = "john@photography.com",
                    PasswordHash = HashPassword("provider123"),
                    Role = "Provider",
                    Phone = "123-456-7891",
                    Address = "456 Provider Ave, City, State",
                    CreatedAt = DateTime.UtcNow
                };

                // Create sample user
                var user = new User
                {
                    Name = "Jane Client",
                    Email = "jane@client.com",
                    PasswordHash = HashPassword("user123"),
                    Role = "User",
                    Phone = "123-456-7892",
                    Address = "789 Client Rd, City, State",
                    CreatedAt = DateTime.UtcNow
                };

                context.Users.AddRange(admin, provider, user);
                context.SaveChanges();

              
            }
            catch (Exception ex)
            {
                transaction.Rollback();
                Console.WriteLine($"Error seeding data: {ex.Message}");
                throw;
            }
        }

        public static string HashPassword(string password)
        {
            using var sha256 = System.Security.Cryptography.SHA256.Create();
            var bytes = System.Text.Encoding.UTF8.GetBytes(password);
            var hash = sha256.ComputeHash(bytes);
            return Convert.ToBase64String(hash);
        }
    }
}