using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GymeSaas.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class ProductionHardeningAndPayments : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Booking_Class_classId",
                table: "Booking");

            migrationBuilder.DropForeignKey(
                name: "FK_Booking_User_userId",
                table: "Booking");

            migrationBuilder.DropIndex(
                name: "IX_Class_tenantId",
                table: "Class");

            migrationBuilder.DropIndex(
                name: "IX_Booking_classId",
                table: "Booking");

            migrationBuilder.AddColumn<string>(
                name: "phone",
                table: "User",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "frozenUntil",
                table: "Membership",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "status",
                table: "Membership",
                type: "text",
                nullable: false,
                defaultValue: "ACTIVE");

            migrationBuilder.AddColumn<double>(
                name: "latitude",
                table: "Gym",
                type: "double precision",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "longitude",
                table: "Gym",
                type: "double precision",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "gymId",
                table: "Class",
                type: "text",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "CheckIn",
                columns: table => new
                {
                    id = table.Column<string>(type: "text", nullable: false),
                    tenantId = table.Column<string>(type: "text", nullable: false),
                    gymId = table.Column<string>(type: "text", nullable: true),
                    userId = table.Column<string>(type: "text", nullable: false),
                    checkedInByUserId = table.Column<string>(type: "text", nullable: true),
                    status = table.Column<string>(type: "text", nullable: false, defaultValue: "GRANTED"),
                    reason = table.Column<string>(type: "text", nullable: true),
                    scannedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CheckIn", x => x.id);
                    table.ForeignKey(
                        name: "FK_CheckIn_User_userId",
                        column: x => x.userId,
                        principalTable: "User",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Payment",
                columns: table => new
                {
                    id = table.Column<string>(type: "text", nullable: false),
                    tenantId = table.Column<string>(type: "text", nullable: false),
                    userId = table.Column<string>(type: "text", nullable: false),
                    membershipId = table.Column<string>(type: "text", nullable: true),
                    recordedByUserId = table.Column<string>(type: "text", nullable: true),
                    amountXof = table.Column<long>(type: "bigint", nullable: false),
                    currency = table.Column<string>(type: "text", nullable: false, defaultValue: "XOF"),
                    provider = table.Column<string>(type: "text", nullable: false, defaultValue: "CASH"),
                    phoneNumber = table.Column<string>(type: "text", nullable: true),
                    transactionRef = table.Column<string>(type: "text", nullable: false),
                    durationMonths = table.Column<int>(type: "integer", nullable: false, defaultValue: 1),
                    status = table.Column<string>(type: "text", nullable: false, defaultValue: "PAID"),
                    createdAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Payment", x => x.id);
                    table.ForeignKey(
                        name: "FK_Payment_User_userId",
                        column: x => x.userId,
                        principalTable: "User",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_User_stripeCustomerId",
                table: "User",
                column: "stripeCustomerId");

            migrationBuilder.CreateIndex(
                name: "IX_Membership_endDate",
                table: "Membership",
                column: "endDate");

            migrationBuilder.CreateIndex(
                name: "IX_Class_gymId",
                table: "Class",
                column: "gymId");

            migrationBuilder.CreateIndex(
                name: "IX_Class_tenantId_schedule",
                table: "Class",
                columns: new[] { "tenantId", "schedule" });

            migrationBuilder.CreateIndex(
                name: "IX_Booking_classId_userId",
                table: "Booking",
                columns: new[] { "classId", "userId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_CheckIn_tenantId_scannedAt",
                table: "CheckIn",
                columns: new[] { "tenantId", "scannedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_CheckIn_userId",
                table: "CheckIn",
                column: "userId");

            migrationBuilder.CreateIndex(
                name: "IX_Payment_tenantId_createdAt",
                table: "Payment",
                columns: new[] { "tenantId", "createdAt" });

            migrationBuilder.CreateIndex(
                name: "IX_Payment_transactionRef",
                table: "Payment",
                column: "transactionRef",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Payment_userId",
                table: "Payment",
                column: "userId");

            migrationBuilder.AddForeignKey(
                name: "FK_Booking_Class_classId",
                table: "Booking",
                column: "classId",
                principalTable: "Class",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Booking_User_userId",
                table: "Booking",
                column: "userId",
                principalTable: "User",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Class_Gym_gymId",
                table: "Class",
                column: "gymId",
                principalTable: "Gym",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Booking_Class_classId",
                table: "Booking");

            migrationBuilder.DropForeignKey(
                name: "FK_Booking_User_userId",
                table: "Booking");

            migrationBuilder.DropForeignKey(
                name: "FK_Class_Gym_gymId",
                table: "Class");

            migrationBuilder.DropTable(
                name: "CheckIn");

            migrationBuilder.DropTable(
                name: "Payment");

            migrationBuilder.DropIndex(
                name: "IX_User_stripeCustomerId",
                table: "User");

            migrationBuilder.DropIndex(
                name: "IX_Membership_endDate",
                table: "Membership");

            migrationBuilder.DropIndex(
                name: "IX_Class_gymId",
                table: "Class");

            migrationBuilder.DropIndex(
                name: "IX_Class_tenantId_schedule",
                table: "Class");

            migrationBuilder.DropIndex(
                name: "IX_Booking_classId_userId",
                table: "Booking");

            migrationBuilder.DropColumn(
                name: "phone",
                table: "User");

            migrationBuilder.DropColumn(
                name: "frozenUntil",
                table: "Membership");

            migrationBuilder.DropColumn(
                name: "status",
                table: "Membership");

            migrationBuilder.DropColumn(
                name: "latitude",
                table: "Gym");

            migrationBuilder.DropColumn(
                name: "longitude",
                table: "Gym");

            migrationBuilder.DropColumn(
                name: "gymId",
                table: "Class");

            migrationBuilder.CreateIndex(
                name: "IX_Class_tenantId",
                table: "Class",
                column: "tenantId");

            migrationBuilder.CreateIndex(
                name: "IX_Booking_classId",
                table: "Booking",
                column: "classId");

            migrationBuilder.AddForeignKey(
                name: "FK_Booking_Class_classId",
                table: "Booking",
                column: "classId",
                principalTable: "Class",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Booking_User_userId",
                table: "Booking",
                column: "userId",
                principalTable: "User",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
