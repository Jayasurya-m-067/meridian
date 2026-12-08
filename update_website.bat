@echo off
cd /d "%~dp0"
echo [1/3] Re-scanning M:\projecto1 videos and resources...
python scan_videos.py
echo [2/3] Generating updated revision cards and notes...
python generate_study_bank.py
echo [3/3] Pushing updates to GitHub (auto-deploys Cloudflare Pages / Vercel)...
git add -A
git diff --cached --quiet
if %errorlevel%==0 (
  echo No changes to push.
) else (
  git commit -m "Update Meridian content"
  git push
  echo Done! Your live website will update in ~30 seconds.
)
pause
