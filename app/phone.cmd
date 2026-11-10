@echo off
rem Open SignSwipe on the USB phone and mirror its screen to the laptop (scrcpy).
rem No dev server needed: the installed app has the HTML inside it. Run again after re-plugging the cable.
cd /d %~dp0
set ADB=C:\Android\Sdk\platform-tools\adb.exe
"%ADB%" start-server >nul 2>&1

rem Right after plugging in, the phone takes a few seconds to show up (and to be allowed for USB debugging)
set /a tries=0
:waitphone
"%ADB%" -d get-state 2>nul | findstr /x device >nul && goto found
set /a tries+=1
if %tries%==1 echo Waiting for the phone... (allow USB debugging on the phone if asked)
if %tries% geq 20 (
  echo No phone found. Check the cable and that USB debugging is allowed, then run this again.
  "%ADB%" devices
  pause
  exit /b 1
)
ping -n 2 127.0.0.1 >nul
goto waitphone

:found
"%ADB%" -d shell am start -n com.donghwa.signboardswipe/.MainActivity >nul
tasklist | findstr /i scrcpy.exe >nul || start "" "C:\src\scrcpy\scrcpy.exe" -d --window-title "SignSwipe - phone" --stay-awake --no-audio
echo Mirroring started.
ping -n 3 127.0.0.1 >nul
