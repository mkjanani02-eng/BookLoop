
FROM eclipse-temurin:21-jdk AS build

WORKDIR /app

COPY backend/src ./backend/src
COPY backend/lib ./backend/lib
COPY database ./database

RUN mkdir -p backend/out && \
    javac --add-modules jdk.httpserver \
    -cp backend/lib/h2-2.2.224.jar \
    -d backend/out \
    $(find backend/src/main/java -name "*.java")

FROM eclipse-temurin:21-jre

WORKDIR /app

COPY --from=build /app/backend/out ./backend/out
COPY --from=build /app/backend/lib ./backend/lib
COPY --from=build /app/database ./database

RUN mkdir -p /app/data

EXPOSE 8080

CMD ["java", "--add-modules", "jdk.httpserver", "-cp", "backend/out:backend/lib/h2-2.2.224.jar", "com.bookloop.BookLoopApplication"]
