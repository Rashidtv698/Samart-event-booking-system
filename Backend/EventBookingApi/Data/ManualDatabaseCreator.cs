using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace EventBookingApi.Data
{
    public static class ManualDatabaseCreator
    {
        public static void CreateTablesManually(ApplicationDbContext context)
        {
            var connection = context.Database.GetDbConnection();
            
            try
            {
                if (connection.State != System.Data.ConnectionState.Open)
                {
                    connection.Open();
                }

                using var command = connection.CreateCommand();
                
                Console.WriteLine("Creating Users table...");
                command.CommandText = @"
                    CREATE TABLE IF NOT EXISTS Users (
                        UserId INTEGER PRIMARY KEY AUTOINCREMENT,
                        Name TEXT NOT NULL,
                        Email TEXT NOT NULL UNIQUE,
                        PasswordHash TEXT NOT NULL,
                        Role TEXT NOT NULL,
                        Phone TEXT,
                        Address TEXT,
                        ProfilePhoto TEXT,
                        CreatedAt TEXT NOT NULL
                    )";
                command.ExecuteNonQuery();
                Console.WriteLine("Users table created.");

                Console.WriteLine("Creating Services table...");
                command.CommandText = @"
                    CREATE TABLE IF NOT EXISTS Services (
                        ServiceId INTEGER PRIMARY KEY AUTOINCREMENT,
                        ProviderId INTEGER NOT NULL,
                        Title TEXT NOT NULL,
                        Description TEXT,
                        Category TEXT NOT NULL,
                        Price REAL NOT NULL,
                        Location TEXT,
                        Images TEXT DEFAULT '[]',
                        AvgRating REAL NOT NULL DEFAULT 0,
                        IsActive INTEGER NOT NULL DEFAULT 1,
                        CreatedAt TEXT NOT NULL,
                        FOREIGN KEY (ProviderId) REFERENCES Users(UserId) ON DELETE RESTRICT
                    )";
                command.ExecuteNonQuery();
                Console.WriteLine("Services table created.");

                Console.WriteLine("Creating Availabilities table...");
                command.CommandText = @"
                    CREATE TABLE IF NOT EXISTS Availabilities (
                        AvailabilityId INTEGER PRIMARY KEY AUTOINCREMENT,
                        ServiceId INTEGER NOT NULL,
                        Date TEXT NOT NULL,
                        StartTime TEXT NOT NULL,
                        EndTime TEXT NOT NULL,
                        IsBooked INTEGER NOT NULL DEFAULT 0,
                        FOREIGN KEY (ServiceId) REFERENCES Services(ServiceId) ON DELETE CASCADE
                    )";
                command.ExecuteNonQuery();
                Console.WriteLine("Availabilities table created.");

                Console.WriteLine("Creating Bookings table...");
                command.CommandText = @"
                    CREATE TABLE IF NOT EXISTS Bookings (
                        BookingId INTEGER PRIMARY KEY AUTOINCREMENT,
                        UserId INTEGER NOT NULL,
                        ServiceId INTEGER NOT NULL,
                        Date TEXT NOT NULL,
                        StartTime TEXT NOT NULL,
                        EndTime TEXT NOT NULL,
                        Status TEXT NOT NULL DEFAULT 'Pending',
                        Amount REAL NOT NULL,
                        CreatedAt TEXT NOT NULL,
                        FOREIGN KEY (UserId) REFERENCES Users(UserId) ON DELETE RESTRICT,
                        FOREIGN KEY (ServiceId) REFERENCES Services(ServiceId) ON DELETE RESTRICT
                    )";
                command.ExecuteNonQuery();
                Console.WriteLine("Bookings table created.");

                Console.WriteLine("Creating Reviews table...");
                command.CommandText = @"
                    CREATE TABLE IF NOT EXISTS Reviews (
                        ReviewId INTEGER PRIMARY KEY AUTOINCREMENT,
                        UserId INTEGER NOT NULL,
                        ServiceId INTEGER NOT NULL,
                        Rating INTEGER NOT NULL,
                        Comment TEXT,
                        CreatedAt TEXT NOT NULL,
                        FOREIGN KEY (UserId) REFERENCES Users(UserId) ON DELETE RESTRICT,
                        FOREIGN KEY (ServiceId) REFERENCES Services(ServiceId) ON DELETE RESTRICT
                    )";
                command.ExecuteNonQuery();
                Console.WriteLine("Reviews table created.");

                Console.WriteLine("Creating Messages table...");
                command.CommandText = @"
                    CREATE TABLE IF NOT EXISTS Messages (
                        MessageId INTEGER PRIMARY KEY AUTOINCREMENT,
                        BookingId INTEGER NOT NULL,
                        SenderId INTEGER NOT NULL,
                        MessageText TEXT NOT NULL,
                        Timestamp TEXT NOT NULL,
                        FOREIGN KEY (BookingId) REFERENCES Bookings(BookingId) ON DELETE RESTRICT,
                        FOREIGN KEY (SenderId) REFERENCES Users(UserId) ON DELETE RESTRICT
                    )";
                command.ExecuteNonQuery();
                Console.WriteLine("Messages table created.");

                Console.WriteLine("All tables created successfully!");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error creating tables: {ex.Message}");
                throw;
            }
            finally
            {
                if (connection.State == System.Data.ConnectionState.Open)
                {
                    connection.Close();
                }
            }
        }

        public static bool CheckIfTablesExist(ApplicationDbContext context)
        {
            var connection = context.Database.GetDbConnection();
            
            try
            {
                if (connection.State != System.Data.ConnectionState.Open)
                {
                    connection.Open();
                }

                using var command = connection.CreateCommand();
                command.CommandText = @"
                    SELECT COUNT(*) FROM sqlite_master 
                    WHERE type = 'table' AND name IN ('Users', 'Services', 'Bookings', 'Reviews', 'Messages', 'Availabilities')";
                
                var tableCount = Convert.ToInt32(command.ExecuteScalar());
                return tableCount == 6;
            }
            finally
            {
                if (connection.State == System.Data.ConnectionState.Open)
                {
                    connection.Close();
                }
            }
        }
    }
}