# 草莓站分支同步与部署规则

官方 `upstream/main` → 本仓库 `origin/main` → 本地 `main` → `custom/main`（保留三个核心功能）→ 服务器部署。

## 1. 同步官方源码

用户在 GitHub 手动将 `QuantumNous/new-api:main` 同步到 `StrawberrysMilk/new-api:main` 后，执行以下检查。每条命令都应成功，任一步失败就停止本次同步，核对远程地址和分叉提交。

```sh
git fetch upstream
git fetch origin
git rev-list --left-right --count upstream/main...origin/main
```

两列都为 0 才能继续。若 Fork 落后，先完成 GitHub 同步。若存在独有提交，先保留并核对这些提交，禁止强推或硬重置覆盖分叉。

在检出 `main` 的干净工作区运行 `git merge --ff-only origin/main`。若所有工作区均未检出 `main`，可在当前工作区用 `git fetch . refs/remotes/origin/main:refs/heads/main` 快进本地分支。随后验证：

```sh
git rev-parse upstream/main origin/main main
git diff --exit-code upstream/main origin/main
git diff --exit-code upstream/main main
```

三个提交号必须相同，两次差异检查均须返回 0。记录本次同步的提交号。自定义代码、项目级 `AGENTS.md` 的自定义规则和本文件只在 `custom/main` 及其工作分支维护，禁止反向合并、拣选或直接提交到任何 `main` 镜像。

## 2. 合入自定义分支并验收

从最新 `origin/custom/main` 创建候选分支，核对并保留本地独有工作，向候选分支合入上一步验证的本地 `main` 提交。合并时保留本文件和根目录 [AGENTS.md](../../AGENTS.md) 的自定义规则。

按根目录“草莓站部署分支”一节逐项验证 API 密钥批量切换分组、API 密钥每日消费限额、媒体工作台集成。即使合并无冲突，也须记录测试、构建及补充验收结果。任一项失败或未验证，暂停更新 `custom/main` 和部署。

## 3. 部署已验收版本

验收通过后将候选版本合入 `custom/main`。核对远程 `origin/custom/main` 的文件树与已验收版本一致，仅从该部署分支构建发布，记录部署提交号和镜像标签。若内容发生变化，重新验收。
