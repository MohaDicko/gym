using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GymeSaas.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class SuperAdminTenantBilling : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "city",
                table: "Tenant",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "contactPhone",
                table: "Tenant",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "lastPaymentAt",
                table: "Tenant",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<long>(
                name: "monthlyFeeXof",
                table: "Tenant",
                type: "bigint",
                nullable: false,
                defaultValue: 30000L);

            migrationBuilder.AddColumn<string>(
                name: "saasPlan",
                table: "Tenant",
                type: "text",
                nullable: false,
                defaultValue: "PRO");

            migrationBuilder.AddColumn<string>(
                name: "saasStatus",
                table: "Tenant",
                type: "text",
                nullable: false,
                defaultValue: "TRIAL");

            migrationBuilder.AddColumn<DateTime>(
                name: "subscriptionEndDate",
                table: "Tenant",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "trialEndsAt",
                table: "Tenant",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "TenantSubscriptionPayment",
                columns: table => new
                {
                    id = table.Column<string>(type: "text", nullable: false),
                    tenantId = table.Column<string>(type: "text", nullable: false),
                    recordedByUserId = table.Column<string>(type: "text", nullable: true),
                    saasPlan = table.Column<string>(type: "text", nullable: false, defaultValue: "PRO"),
                    amountXof = table.Column<long>(type: "bigint", nullable: false),
                    currency = table.Column<string>(type: "text", nullable: false, defaultValue: "XOF"),
                    provider = table.Column<string>(type: "text", nullable: false, defaultValue: "ORANGE_MONEY"),
                    phoneNumber = table.Column<string>(type: "text", nullable: true),
                    transactionRef = table.Column<string>(type: "text", nullable: false),
                    durationMonths = table.Column<int>(type: "integer", nullable: false, defaultValue: 1),
                    status = table.Column<string>(type: "text", nullable: false, defaultValue: "PAID"),
                    notes = table.Column<string>(type: "text", nullable: true),
                    createdAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TenantSubscriptionPayment", x => x.id);
                    table.ForeignKey(
                        name: "FK_TenantSubscriptionPayment_Tenant_tenantId",
                        column: x => x.tenantId,
                        principalTable: "Tenant",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Tenant_saasStatus",
                table: "Tenant",
                column: "saasStatus");

            migrationBuilder.CreateIndex(
                name: "IX_Tenant_subscriptionEndDate",
                table: "Tenant",
                column: "subscriptionEndDate");

            migrationBuilder.CreateIndex(
                name: "IX_TenantSubscriptionPayment_status",
                table: "TenantSubscriptionPayment",
                column: "status");

            migrationBuilder.CreateIndex(
                name: "IX_TenantSubscriptionPayment_tenantId_createdAt",
                table: "TenantSubscriptionPayment",
                columns: new[] { "tenantId", "createdAt" });

            migrationBuilder.CreateIndex(
                name: "IX_TenantSubscriptionPayment_transactionRef",
                table: "TenantSubscriptionPayment",
                column: "transactionRef",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "TenantSubscriptionPayment");

            migrationBuilder.DropIndex(
                name: "IX_Tenant_saasStatus",
                table: "Tenant");

            migrationBuilder.DropIndex(
                name: "IX_Tenant_subscriptionEndDate",
                table: "Tenant");

            migrationBuilder.DropColumn(
                name: "city",
                table: "Tenant");

            migrationBuilder.DropColumn(
                name: "contactPhone",
                table: "Tenant");

            migrationBuilder.DropColumn(
                name: "lastPaymentAt",
                table: "Tenant");

            migrationBuilder.DropColumn(
                name: "monthlyFeeXof",
                table: "Tenant");

            migrationBuilder.DropColumn(
                name: "saasPlan",
                table: "Tenant");

            migrationBuilder.DropColumn(
                name: "saasStatus",
                table: "Tenant");

            migrationBuilder.DropColumn(
                name: "subscriptionEndDate",
                table: "Tenant");

            migrationBuilder.DropColumn(
                name: "trialEndsAt",
                table: "Tenant");
        }
    }
}
