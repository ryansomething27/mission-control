@echo off
echo ========================================
echo Checking Portrait Videos
echo ========================================
echo.
echo Expected portraits (from agents.ts):
echo.

cd /d C:\Projects\mission-control-react\public\portraits

echo EXISTING FILES:
echo ----------------
dir /b *.mp4
echo.

echo CHECKING FOR MISSING:
echo ----------------

if not exist "bridget.mp4" echo MISSING: bridget.mp4
if not exist "Eli.mp4" echo MISSING: Eli.mp4
if not exist "Fred.mp4" echo MISSING: Fred.mp4
if not exist "kori.mp4" echo MISSING: kori.mp4
if not exist "Maya.mp4" echo MISSING: Maya.mp4
if not exist "Nora.mp4" echo MISSING: Nora.mp4
if not exist "Noah.mp4" echo MISSING: Noah.mp4
if not exist "Leo.mp4" echo MISSING: Leo.mp4
if not exist "Zane.mp4" echo MISSING: Zane.mp4
if not exist "Terry.mp4" echo MISSING: Terry.mp4
if not exist "Harper.mp4" echo MISSING: Harper.mp4
if not exist "Nicole.mp4" echo MISSING: Nicole.mp4
if not exist "Tess.mp4" echo MISSING: Tess.mp4
if not exist "milo.mp4" echo MISSING: milo.mp4
if not exist "Alex.mp4" echo MISSING: Alex.mp4
if not exist "william.mp4" echo MISSING: william.mp4
if not exist "Taylor.mp4" echo MISSING: Taylor.mp4 (could be taylor.mp4)
if not exist "martyb.mp4" echo MISSING: martyb.mp4
if not exist "MartyK.mp4" echo MISSING: MartyK.mp4
if not exist "Sergio.mp4" echo MISSING: Sergio.mp4
if not exist "rebecca.mp4" echo MISSING: rebecca.mp4
if not exist "emma.mp4" echo MISSING: emma.mp4
if not exist "Eddie.mp4" echo MISSING: Eddie.mp4
if not exist "avery.mp4" echo MISSING: avery.mp4

echo.
echo ========================================
echo Check Complete
echo ========================================
pause
