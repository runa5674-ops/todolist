# 피처 그래픽을 정확히 1024×500으로 리사이즈
# Google Play 피처 그래픽 사이즈 요구사항 충족용

Add-Type -AssemblyName System.Drawing

$src = "C:\Users\some5\Downloads\_C__Users_some5_OneDrive_%EB%B0%94%ED%83%95%20%ED%99%94%EB%A9%B4_zzamzzame_PReel_scripts_store_store-feature-graphic.html.png"
# 한글 경로 회피용으로 Downloads에 임시 저장 후 bash에서 이동
$dest = "C:\Users\some5\Downloads\feature-graphic-1024x500.png"

# 1. 원본 로드
$origImage = [System.Drawing.Image]::FromFile($src)

# 2. 1024x500 빈 비트맵 생성
$resized = New-Object System.Drawing.Bitmap 1024, 500
$graphics = [System.Drawing.Graphics]::FromImage($resized)

# 고품질 리샘플링 옵션 적용
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

# 3. 그리기 + 저장
$graphics.DrawImage($origImage, 0, 0, 1024, 500)
$graphics.Dispose()

# 원본 핸들 먼저 닫기 (이걸 안 하면 GDI+ 에러)
$origImage.Dispose()

$resized.Save($dest, [System.Drawing.Imaging.ImageFormat]::Png)
$resized.Dispose()

Write-Host "리사이즈 완료: $dest"
