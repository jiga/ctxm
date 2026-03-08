# Homebrew Formula for ctxm

This directory contains the Homebrew formula for the `j2p2/homebrew-ctxm` tap.

## Setup

1. Create a new GitHub repo named `homebrew-ctxm` under the `j2p2` org/user
2. Copy `Formula/ctxm.rb` to that repo's root or `Formula/` directory
3. After the first GitHub release, update the SHA256 placeholders with actual checksums:
   ```bash
   shasum -a 256 dist/bin/ctxm-*
   ```
4. Users can then install via:
   ```bash
   brew tap j2p2/ctxm
   brew install ctxm
   ```
