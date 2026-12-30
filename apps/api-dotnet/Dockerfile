# ── Stage 1: Build ───────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

COPY GymeSaas.Api/GymeSaas.Api.csproj GymeSaas.Api/
RUN dotnet restore GymeSaas.Api/GymeSaas.Api.csproj

COPY GymeSaas.Api/ GymeSaas.Api/
WORKDIR /src/GymeSaas.Api
RUN dotnet publish GymeSaas.Api.csproj -c Release -o /app/publish --no-restore

# ── Stage 2: Runtime (léger et sécurisé pour VPS OVH Linux) ──────────────────
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS runtime
WORKDIR /app

ENV ASPNETCORE_URLS=http://+:3001
ENV ASPNETCORE_ENVIRONMENT=Production
ENV PORT=3001
# Optimisation RAM pour VPS mutualisé (10 SaaS sur 8 Go RAM)
ENV DOTNET_gcServer=0
ENV DOTNET_GCHeapHardLimit=0x10000000

COPY --from=build /app/publish .

# Utilisateur non-root par sécurité (disponible nativement dans aspnet:9.0)
USER app

EXPOSE 3001
ENTRYPOINT ["dotnet", "GymeSaas.Api.dll"]
