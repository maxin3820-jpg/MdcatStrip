@echo off
echo Cleaning build artifacts...
if exist .next rmdir /s /q .next
if exist out rmdir /s /q out

echo.
echo Build cache cleaned!
echo Now run: npm run build
echo.
pause
