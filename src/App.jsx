import { useState, useRef, useEffect, useCallback } from 'react'

const POSITIONS = [
  { value: 'top-left', label: '左上' },
  { value: 'top-center', label: '上' },
  { value: 'top-right', label: '右上' },
  { value: 'middle-left', label: '左' },
  { value: 'center', label: '居中' },
  { value: 'middle-right', label: '右' },
  { value: 'bottom-left', label: '左下' },
  { value: 'bottom-center', label: '下' },
  { value: 'bottom-right', label: '右下' },
]

const ALLOWED_POSITIONS = new Set([
  'top-left',
  'top-right',
  'center',
  'bottom-left',
  'bottom-right',
])

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = e.target.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function drawCover(ctx, img, dw, dh) {
  const sr = img.width / img.height
  const dr = dw / dh
  let sx = 0
  let sy = 0
  let sw = img.width
  let sh = img.height
  if (sr > dr) {
    sw = img.height * dr
    sx = (img.width - sw) / 2
  } else {
    sh = img.width / dr
    sy = (img.height - sh) / 2
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh)
}

function computeLogoRect(position, canvasW, canvasH, logoW, logoH) {
  const padX = Math.round(canvasW * 0.02)
  const padY = Math.round(canvasH * 0.02)
  let x = padX
  let y = padY
  if (position === 'top-right') {
    x = canvasW - logoW - padX
  } else if (position === 'bottom-left') {
    y = canvasH - logoH - padY
  } else if (position === 'bottom-right') {
    x = canvasW - logoW - padX
    y = canvasH - logoH - padY
  } else if (position === 'center') {
    x = (canvasW - logoW) / 2
    y = (canvasH - logoH) / 2
  }
  return { x, y }
}

export default function App() {
  const [mainImage, setMainImage] = useState(null)
  const [mainName, setMainName] = useState('')
  const [logoImage, setLogoImage] = useState(null)
  const [logoName, setLogoName] = useState('')
  const [targetWidth, setTargetWidth] = useState(1200)
  const [targetHeight, setTargetHeight] = useState(800)
  const [position, setPosition] = useState('bottom-right')
  const [logoScale, setLogoScale] = useState(15)
  const [logoOpacity, setLogoOpacity] = useState(80)
  const [format, setFormat] = useState('png')
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!mainImage) return
    const canvas = canvasRef.current
    if (!canvas) return
    const w = Math.max(1, Math.floor(Number(targetWidth) || 0))
    const h = Math.max(1, Math.floor(Number(targetHeight) || 0))
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'

    if (format === 'jpg') {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, w, h)
    } else {
      ctx.clearRect(0, 0, w, h)
    }

    drawCover(ctx, mainImage, w, h)

    if (logoImage) {
      const logoW = Math.max(1, Math.round((w * logoScale) / 100))
      const logoH = Math.max(1, Math.round(logoW * (logoImage.height / logoImage.width)))
      const { x, y } = computeLogoRect(position, w, h, logoW, logoH)
      ctx.globalAlpha = logoOpacity / 100
      ctx.drawImage(logoImage, x, y, logoW, logoH)
      ctx.globalAlpha = 1
    }
  }, [mainImage, logoImage, targetWidth, targetHeight, position, logoScale, logoOpacity, format])

  const onPickMain = useCallback(async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const img = await loadImageFromFile(file)
      setMainImage(img)
      setMainName(file.name)
    } catch {
      alert('图片读取失败，请换一张试试。')
    }
    e.target.value = ''
  }, [])

  const onPickLogo = useCallback(async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const img = await loadImageFromFile(file)
      setLogoImage(img)
      setLogoName(file.name)
    } catch {
      alert('LOGO 读取失败，请换一张试试。')
    }
    e.target.value = ''
  }, [])

  const onDownload = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || !mainImage) return
    const mime = format === 'jpg' ? 'image/jpeg' : 'image/png'
    const ext = format === 'jpg' ? 'jpg' : 'png'
    const quality = format === 'jpg' ? 0.92 : undefined
    canvas.toBlob(
      (blob) => {
        if (!blob) return
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        const base = mainName.replace(/\.[^.]+$/, '') || 'image'
        a.href = url
        a.download = `${base}_${canvas.width}x${canvas.height}.${ext}`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      },
      mime,
      quality,
    )
  }, [mainImage, mainName, format])

  const onClearLogo = useCallback(() => {
    setLogoImage(null)
    setLogoName('')
  }, [])

  return (
    <div className="app">
      <div className="header">
        <h1>图片编辑工具</h1>
        <div className="privacy-notice">
          图片仅在浏览器本地处理，不会上传服务器
        </div>
      </div>

      <div className="layout">
        <div className="panel">
          <div className="section">
            <h2>1. 上传图片</h2>
            <label className="file-btn">
              选择图片
              <input type="file" accept="image/*" onChange={onPickMain} />
            </label>
            {mainName && (
              <div className="file-info">
                已选择：{mainName}
                {mainImage && (
                  <> （原图 {mainImage.width} × {mainImage.height}）</>
                )}
              </div>
            )}
          </div>

          <div className="section">
            <h2>2. 输出尺寸</h2>
            <div className="row">
              <div className="field">
                <label>宽度 (px)</label>
                <input
                  type="number"
                  min="1"
                  max="8000"
                  value={targetWidth}
                  onChange={(e) => setTargetWidth(e.target.value)}
                />
              </div>
              <div className="field">
                <label>高度 (px)</label>
                <input
                  type="number"
                  min="1"
                  max="8000"
                  value={targetHeight}
                  onChange={(e) => setTargetHeight(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="section">
            <h2>3. LOGO 水印（可选）</h2>
            <label className="file-btn">
              {logoImage ? '更换 LOGO' : '选择 LOGO 图片'}
              <input type="file" accept="image/*" onChange={onPickLogo} />
            </label>
            {logoName && (
              <div className="file-info">
                已选择：{logoName}
                <button
                  className="btn btn-ghost"
                  style={{ marginLeft: 8, padding: '2px 8px', fontSize: 12 }}
                  onClick={onClearLogo}
                >
                  移除
                </button>
              </div>
            )}

            <div className="field" style={{ marginTop: 14 }}>
              <label>位置</label>
              <div className="position-grid">
                {POSITIONS.map((p) => {
                  const allowed = ALLOWED_POSITIONS.has(p.value)
                  return (
                    <button
                      key={p.value}
                      className={position === p.value ? 'active' : ''}
                      disabled={!allowed || !logoImage}
                      onClick={() => setPosition(p.value)}
                    >
                      {allowed ? p.label : ''}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="field">
              <label>大小（占图片宽度的百分比）</label>
              <div className="range-row">
                <input
                  type="range"
                  min="2"
                  max="60"
                  value={logoScale}
                  disabled={!logoImage}
                  onChange={(e) => setLogoScale(Number(e.target.value))}
                />
                <span className="range-value">{logoScale}%</span>
              </div>
            </div>

            <div className="field">
              <label>透明度</label>
              <div className="range-row">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={logoOpacity}
                  disabled={!logoImage}
                  onChange={(e) => setLogoOpacity(Number(e.target.value))}
                />
                <span className="range-value">{logoOpacity}%</span>
              </div>
            </div>
          </div>

          <div className="section">
            <h2>4. 导出</h2>
            <div className="field">
              <label>格式</label>
              <div className="format-toggle">
                <button
                  className={format === 'png' ? 'active' : ''}
                  onClick={() => setFormat('png')}
                >
                  PNG
                </button>
                <button
                  className={format === 'jpg' ? 'active' : ''}
                  onClick={() => setFormat('jpg')}
                >
                  JPG
                </button>
              </div>
            </div>
            <button
              className="btn btn-primary"
              disabled={!mainImage}
              onClick={onDownload}
            >
              下载处理后的图片
            </button>
          </div>
        </div>

        <div className="preview">
          <div className="preview-header">
            <h2>预览</h2>
            {mainImage && (
              <span className="preview-meta">
                输出 {Number(targetWidth) || 0} × {Number(targetHeight) || 0} ·{' '}
                {format.toUpperCase()}
              </span>
            )}
          </div>
          <div className="canvas-wrap">
            {mainImage ? (
              <canvas ref={canvasRef} />
            ) : (
              <div className="empty">请在左侧上传图片后预览</div>
            )}
          </div>
        </div>
      </div>

      <div className="footer">
        所有处理均在浏览器本地完成 · 关闭页面后不留存任何数据
      </div>
    </div>
  )
}
