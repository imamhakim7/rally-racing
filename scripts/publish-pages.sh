#!/usr/bin/env bash
# Publish to the single GitHub Pages branch (`gh-pages`), the one source GitHub
# serves production AND the per-PR previews from (#APEX-15).
#
#   scripts/publish-pages.sh root <build-dir>
#   scripts/publish-pages.sh preview <pr-number> <build-dir>
#   scripts/publish-pages.sh remove-preview <pr-number>
#
# Two workflows write this branch, so the rules are:
#   * only the caller's paths are touched: a root publish preserves `pr-preview/`,
#     a preview publish preserves the root and the other previews;
#   * the push is a NORMAL fast-forward, retried from the branch's NEW tip when it
#     loses a race — never `--force`. A force push from a stale checkout is what
#     rewound this branch and briefly removed production's root (review finding on
#     #APEX-15), and a stale force push is a data-loss bug, not a deploy.
set -euo pipefail

BRANCH="${PAGES_BRANCH:-gh-pages}"
MODE="${1:?usage: publish-pages.sh root|preview|remove-preview ...}"

abspath() { ( cd "$(dirname "$1")" && printf '%s/%s' "$(pwd)" "$(basename "$1")" ); }

case "$MODE" in
  root)
    SRC="$(abspath "${2:?build dir}")"
    MSG="deploy: production build ${GITHUB_SHA:-local}"
    ;;
  preview)
    PR="${2:?pr number}"
    SRC="$(abspath "${3:?build dir}")"
    MSG="deploy: preview for PR #${PR} (${GITHUB_SHA:-local})"
    ;;
  remove-preview)
    PR="${2:?pr number}"
    MSG="deploy: remove preview for PR #${PR}"
    ;;
  *)
    echo "unknown mode: $MODE" >&2
    exit 2
    ;;
esac

if [ "$MODE" != "remove-preview" ] && [ ! -f "$SRC/index.html" ]; then
  echo "build dir has no index.html: $SRC" >&2
  exit 1
fi

work="$(mktemp -d)"
cleanup() {
  git worktree remove --force "$work" >/dev/null 2>&1 || true
  rm -rf "$work"
}
trap cleanup EXIT

git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"

apply() {
  case "$MODE" in
    root)
      # The root belongs to pages.yml; pr-preview/ belongs to preview.yml.
      find . -mindepth 1 -maxdepth 1 ! -name .git ! -name pr-preview -exec rm -rf {} +
      cp -a "$SRC/." .
      # Legacy Pages builds run Jekyll, which drops paths starting with "_"
      # (e.g. _headers) and is slower; the site is already static.
      : > .nojekyll
      ;;
    preview)
      rm -rf "pr-preview/pr-${PR}"
      mkdir -p "pr-preview/pr-${PR}"
      cp -a "$SRC/." "pr-preview/pr-${PR}/"
      ;;
    remove-preview)
      rm -rf "pr-preview/pr-${PR}"
      ;;
  esac
}

git worktree add --detach "$work" HEAD

for attempt in 1 2 3 4 5; do
  (
    cd "$work"
    # FETCH_HEAD is per-worktree, so fetch here, not in the caller's checkout.
    git fetch --quiet origin "$BRANCH"
    git reset --quiet --hard FETCH_HEAD
    git clean -qfd
    apply
    git add -A
  )
  if ( cd "$work" && git diff --cached --quiet ); then
    echo "nothing to publish (${MODE} already current)"
    exit 0
  fi
  ( cd "$work" && git commit --quiet -m "$MSG" )
  if ( cd "$work" && git push origin "HEAD:refs/heads/${BRANCH}" ); then
    echo "published ${MODE} to ${BRANCH} (attempt ${attempt})"
    exit 0
  fi
  echo "push rejected; retrying from the new tip (attempt ${attempt})" >&2
done

echo "publishing to ${BRANCH} failed after 5 attempts" >&2
exit 1
