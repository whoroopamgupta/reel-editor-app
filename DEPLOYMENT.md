# Deployment Guide

This guide covers deploying the Reels Editor app to various hosting platforms.

## Prerequisites

- Node.js 18+ installed
- Project built successfully (`npm run build`)

## Build for Production

```bash
# Install dependencies
npm install

# Create production build
npm run build
```

This creates a `dist/` folder with optimized static files.

## Deployment Options

### 1. Vercel (Recommended)

**Easiest deployment with automatic builds**

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Or connect your GitHub repository to Vercel:
1. Push code to GitHub
2. Import project in Vercel dashboard
3. Configure build settings:
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

### 2. Netlify

**Simple drag-and-drop or CLI deployment**

#### Option A: Drag and Drop
1. Run `npm run build`
2. Go to [Netlify Drop](https://app.netlify.com/drop)
3. Drag the `dist/` folder

#### Option B: Netlify CLI
```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist
```

#### Option C: GitHub Integration
1. Push code to GitHub
2. Connect repository in Netlify
3. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`

### 3. GitHub Pages

**Free hosting for public repositories**

```bash
# Install gh-pages
npm install -D gh-pages

# Add to package.json scripts:
# "deploy": "npm run build && gh-pages -d dist"

# Deploy
npm run deploy
```

**Important**: Update `vite.config.js` for GitHub Pages:
```js
export default defineConfig({
  base: '/your-repo-name/',
  // ... rest of config
})
```

### 4. AWS S3 + CloudFront

**Scalable cloud hosting**

1. Build the project: `npm run build`
2. Create S3 bucket (enable static website hosting)
3. Upload `dist/` contents to bucket
4. Create CloudFront distribution pointing to S3
5. Configure HTTPS with ACM certificate

### 5. Firebase Hosting

**Google's hosting platform**

```bash
# Install Firebase CLI
npm i -g firebase-tools

# Login
firebase login

# Initialize
firebase init hosting

# Configure:
# - Public directory: dist
# - Single-page app: Yes
# - GitHub integration: Optional

# Deploy
firebase deploy
```

### 6. Docker

**Containerized deployment**

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Build and run:
```bash
docker build -t reels-editor .
docker run -p 80:80 reels-editor
```

### 7. Self-Hosted (Nginx)

**Your own server**

1. Build: `npm run build`
2. Copy `dist/` to server: `scp -r dist/* user@server:/var/www/reels-editor/`
3. Configure Nginx:

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/reels-editor;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Enable gzip
    gzip on;
    gzip_types text/css application/javascript application/json;
    
    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

4. Restart Nginx: `sudo systemctl restart nginx`

## Configuration for Different Environments

### Base URL Configuration

If deploying to a subdirectory, update `vite.config.js`:

```js
export default defineConfig({
  base: '/subdirectory/',
  // ... rest of config
})
```

### Environment Variables

Create `.env.production`:
```
VITE_APP_TITLE=Reels Editor
VITE_API_URL=https://your-domain.com
```

Access in code:
```js
const title = import.meta.env.VITE_APP_TITLE;
```

## Post-Deployment Checklist

- [ ] Test video upload
- [ ] Test text overlay editing
- [ ] Test video processing
- [ ] Test FFmpeg.wasm loading
- [ ] Test individual download
- [ ] Test bulk ZIP download
- [ ] Test on mobile devices
- [ ] Verify HTTPS is working
- [ ] Check browser console for errors
- [ ] Test with different video formats
- [ ] Verify audio preservation

## Performance Optimization

### 1. Enable Compression

Most hosting platforms enable gzip/brotli automatically. Verify with:
```bash
curl -H "Accept-Encoding: gzip" -I https://your-domain.com
```

### 2. CDN Configuration

For better global performance:
- Use CloudFront (AWS)
- Use Cloudflare (free tier available)
- Enable caching for static assets

### 3. Headers Configuration

Add to hosting platform:
```
Cache-Control: public, max-age=31536000, immutable  # For JS/CSS
Cache-Control: no-cache                              # For HTML
```

## Security Headers

Add security headers (example for Netlify in `netlify.toml`):

```toml
[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    X-XSS-Protection = "1; mode=block"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Permissions-Policy = "camera=(), microphone=(), geolocation=()"
```

## Monitoring

### 1. Analytics (Optional)

Add to `index.html` before `</head>`:
```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_ID');
</script>
```

### 2. Error Tracking

Consider adding Sentry or similar:
```bash
npm install @sentry/react
```

## Troubleshooting Deployment Issues

### Issue: White screen after deployment
**Solution**: Check browser console for errors. Verify `base` path in vite.config.js matches deployment path.

### Issue: FFmpeg.wasm fails to load
**Solution**: Ensure CDN URLs are accessible. Check CORS headers. Verify HTTPS is enabled.

### Issue: Videos won't process
**Solution**: Check browser compatibility. Verify SharedArrayBuffer support (requires HTTPS and specific headers).

### Issue: Large bundle size
**Solution**: Already optimized. FFmpeg.wasm is lazy-loaded. Consider code splitting if needed.

## Custom Domain Setup

### Vercel
1. Go to Project Settings → Domains
2. Add your domain
3. Update DNS records as instructed

### Netlify
1. Go to Domain Settings
2. Add custom domain
3. Configure DNS or use Netlify DNS

### CloudFront
1. Add alternate domain name (CNAME)
2. Request/import SSL certificate in ACM
3. Update DNS to point to CloudFront distribution

## SSL/HTTPS

**Required for full functionality** (SharedArrayBuffer needs HTTPS)

- Vercel/Netlify: Automatic SSL
- CloudFront: Use ACM certificate
- Self-hosted: Use Let's Encrypt (certbot)

```bash
# Let's Encrypt with certbot
sudo certbot --nginx -d your-domain.com
```

## Scaling Considerations

This is a frontend-only app, so scaling is simple:
- Use CDN for global distribution
- Enable caching for static assets
- No backend scaling needed (all processing is client-side)

## Cost Estimates

- **Vercel**: Free tier (100GB bandwidth)
- **Netlify**: Free tier (100GB bandwidth)
- **GitHub Pages**: Free for public repos
- **Firebase**: Free tier (10GB storage, 360MB/day transfer)
- **AWS S3 + CloudFront**: ~$1-5/month for low traffic
- **Self-hosted**: VPS cost (~$5-10/month)

## Backup and Versioning

Since this is a static site:
1. Keep `dist/` folder in version control (optional)
2. Tag releases in git: `git tag v1.0.0`
3. Use deployment platform's rollback feature if needed

## Continuous Deployment

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm run build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

## Support

For deployment issues:
1. Check hosting platform documentation
2. Verify build succeeds locally
3. Check browser console for errors
4. Ensure HTTPS is enabled
5. Verify all static assets are accessible

## Recommended Hosting

For this app, we recommend:
1. **Vercel** - Best developer experience, automatic HTTPS
2. **Netlify** - Great free tier, easy setup
3. **GitHub Pages** - Free for public repos

All three provide:
- Automatic HTTPS
- Global CDN
- Easy deployment
- Free tier available

