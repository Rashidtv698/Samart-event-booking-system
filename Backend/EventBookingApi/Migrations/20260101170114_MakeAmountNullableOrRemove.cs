using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EventBookingApi.Migrations
{
    /// <inheritdoc />
    public partial class MakeAmountNullableOrRemove : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
             migrationBuilder.AlterColumn<decimal>(
            name: "Amount",
            table: "Bookings",
            type: "TEXT",
            nullable: true, // Change to nullable
            oldClrType: typeof(decimal),
            oldType: "TEXT");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
             migrationBuilder.AlterColumn<decimal>(
            name: "Amount",
            table: "Bookings",
            type: "TEXT",
            nullable: false,
            oldClrType: typeof(decimal),
            oldType: "TEXT",
            oldNullable: true);
        }
    }
}