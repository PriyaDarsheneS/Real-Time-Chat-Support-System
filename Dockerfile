# Multi-Stage Build for Spring Boot Backend
FROM maven:3.9.6-eclipse-temurin-17 AS build
WORKDIR /app
COPY 0bd7ce27-41bf-49bd-aaf8-c3cc5d4335ef-137ee915-b8af-4c34-843c-75649c73bae6/springapp/pom.xml ./pom.xml
COPY 0bd7ce27-41bf-49bd-aaf8-c3cc5d4335ef-137ee915-b8af-4c34-843c-75649c73bae6/springapp/src ./src
RUN mvn clean package -DskipTests

# Lean Runtime
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENV PORT=8080
CMD java -Dserver.port=${PORT} -jar app.jar
