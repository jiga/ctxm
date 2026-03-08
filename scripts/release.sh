#!/usr/bin/env bash
# Build all platform binaries + create GitHub release
# Usage: ./scripts/release.sh 0.1.0

set -e
VERSION=${1:-$(node -p "require('./package.json').version")}

echo "Building ctxm v$VERSION for all platforms..."
mkdir -p dist/bin

bun build --compile src/index.ts --target bun-linux-x64-modern --outfile dist/bin/ctxm-linux-x64
bun build --compile src/index.ts --target bun-linux-arm64 --outfile dist/bin/ctxm-linux-arm64
bun build --compile src/index.ts --target bun-darwin-x64 --outfile dist/bin/ctxm-darwin-x64
bun build --compile src/index.ts --target bun-darwin-arm64 --outfile dist/bin/ctxm-darwin-arm64

echo "Binaries built:"
ls -lh dist/bin/

echo ""
echo "Next steps:"
echo "  1. git tag v$VERSION && git push origin v$VERSION"
echo "  2. gh release create v$VERSION dist/bin/* --title 'ctxm v$VERSION' --notes ''"
echo "  3. bun run build && npm publish"
echo "  4. Update Homebrew formula with new SHA256s"
