class Ctxm < Formula
  desc "AI context file manager — scaffold and lint CLAUDE.md / AGENTS.md"
  homepage "https://github.com/j2p2/ctxm"
  version "0.1.0"
  license "MIT"

  on_macos do
    on_arm do
      url "https://github.com/j2p2/ctxm/releases/download/v#{version}/ctxm-darwin-arm64"
      sha256 "PLACEHOLDER_DARWIN_ARM64"
    end
    on_intel do
      url "https://github.com/j2p2/ctxm/releases/download/v#{version}/ctxm-darwin-x64"
      sha256 "PLACEHOLDER_DARWIN_X64"
    end
  end

  on_linux do
    on_arm do
      url "https://github.com/j2p2/ctxm/releases/download/v#{version}/ctxm-linux-arm64"
      sha256 "PLACEHOLDER_LINUX_ARM64"
    end
    on_intel do
      url "https://github.com/j2p2/ctxm/releases/download/v#{version}/ctxm-linux-x64"
      sha256 "PLACEHOLDER_LINUX_X64"
    end
  end

  def install
    bin.install Dir["ctxm-*"].first => "ctxm"
  end

  test do
    assert_match version.to_s, shell_output("#{bin}/ctxm --version")
  end
end
