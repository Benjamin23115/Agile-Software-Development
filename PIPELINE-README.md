# CI/CD Pipeline Overview

This document describes the GitLab CI/CD pipeline configuration, including stages, tools, and guidance for local execution and troubleshooting.

---

## 1. Introduction

The pipeline automates the following steps for a Node.js and AWS CDK–based web application:

1. **Setup**: Install dependencies
2. **Lint**: Check code quality with ESLint
3. **Build**: Compile infrastructure and front-end code
4. **Test**: Run end-to-end tests
5. **Deploy**: Publish to GitLab Pages

---

## 2. Details

### 2.1 Tools Used

* **GitLab CI/CD**: Pipeline orchestration
* **Node.js 20**: Runtime for scripts and builds
* **npm**: Dependency management
* **AWS CDK**: Infrastructure-as-code toolkit
* **SvelteKit**: Front-end framework
* **Cypress**: E2E testing
* **Mochawesome**: Test report generation
* **ESLint**: Code linting and styling
* **Docker (optional)**: Local runner environment

### 2.2 Pipeline Stages and Flow

```mermaid
flowchart LR
    subgraph Setup
      A[install_cdk_dependencies]
      B[install_web_app_dependencies]
    end
    subgraph Lint
      G[lint_code]
    end
    subgraph Build
      C[check_cdk_build]
      D[check_web_app_build]
    end
    subgraph Test
      E[test_app]
    end
    subgraph Deploy
      F[deploy_web_app]
    end

    A --> C
    B --> D
    A & B --> G --> C & D
    C --> E
    D --> E
    E --> F
```

### 2.3 How to Run the Pipeline Locally

1. **Install GitLab Runner** ([https://docs.gitlab.com/runner/install/](https://docs.gitlab.com/runner/install/))
2. Register a runner:

   ```bash
   gitlab-runner register \
     --non-interactive \
     --url https://gitlab.com/ \
     --registration-token $REGISTRATION_TOKEN \
     --executor docker \
     --docker-image node:20
   ```
3. Execute jobs locally:

   ```bash
   gitlab-runner exec docker install_cdk_dependencies
   gitlab-runner exec docker install_web_app_dependencies
   gitlab-runner exec docker lint_code
   gitlab-runner exec docker check_web_app_build
   # or run the full pipeline
   gitlab-runner exec docker --builds-dir . build
   ```

> **Note**: Ensure your working directory matches the pipeline’s root (where `.gitlab-ci.yml` resides).

### 2.4 Troubleshooting Guidance

| Issue                                | Solution                                                                                       |
| ------------------------------------ | ---------------------------------------------------------------------------------------------- |
| **Cache misses**                     | Verify cache key patterns and runner permissions; clear cache with `gitlab-runner cache-clear` |
| **CDK version mismatch**             | Lock CDK version in `package.json`; run `npm ci` in the `cdk/` directory                       |
| **Build failures (missing modules)** | Confirm `npm ci` ran successfully; inspect `node_modules/`; delete and reinstall cache         |
| **Lint errors**                      | Fix reported ESLint violations or adjust `.eslintrc.js`; re-run `npx eslint` locally           |
| **Cypress tests hang or fail**       | Increase Docker memory; run `npx cypress open` locally to debug                                |
| **Permission denied on artifacts**   | Ensure runner user has write access to the project directory                                   |

---

## 3. Pipeline Configuration (YAML)

```yaml
stages:
  - setup
  - lint
  - build
  - test
  - deploy

default:
  image: node:20

# ——— Templates for Reuse ———
.setup_template: &setup_template
  image: node:20
  rules:
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event"'
    - if: '$CI_COMMIT_BRANCH == "main"'

.web_cache: &web_cache
  cache:
    key: "npm-${CI_COMMIT_REF_SLUG}"
    paths:
      - client/node_modules

.cdk_cache: &cdk_cache
  cache:
    key: "npm-${CI_COMMIT_REF_SLUG}"
    paths:
      - cdk/node_modules

# ——— Setup Jobs ———
install_cdk_dependencies:
  extends: .setup_template
  stage: setup
  script:
    - echo "Installing CDK Dependencies"
    - cd cdk
    - npm ci
    - echo "Finished installing CDK Dependencies"
  <<: *cdk_cache
  artifacts:
    paths:
      - cdk/node_modules
    expire_in: 10min
  rules:
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event"'
    - if: '$CI_COMMIT_BRANCH == "main"'
      changes:
        - cdk/**

install_web_app_dependencies:
  extends: .setup_template
  stage: setup
  script:
    - echo "Installing Web App Dependencies"
    - cd client
    - npm ci
    - echo "Finished installing Web App Dependencies"
  <<: *web_cache
  artifacts:
    paths:
      - client/node_modules
    expire_in: 10min
  rules:
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event"'
    - if: '$CI_COMMIT_BRANCH == "main"'
      changes:
        - client/**

# ——— Lint Jobs ———
lint_cdk:
  extends: .setup_template
  stage: lint
  needs:
    - install_cdk_dependencies
  <<: *cdk_cache
  script:
    - echo "Running ESLint on CDK..."
    - cd cdk
    - npm run lint 
    - echo "CDK lint passed"
  rules:
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event"'
    - if: '$CI_COMMIT_BRANCH == "main"'
      changes:
        - cdk/**

lint_web_app:
  extends: .setup_template
  stage: lint
  needs:
    - install_web_app_dependencies
  <<: *web_cache
  script:
    - echo "Running ESLint & svelte-check on client..."
    - cd client
    - npm run lint
    - echo "Web-app lint passed"
  rules:
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event"'
    - if: '$CI_COMMIT_BRANCH == "main"'
      changes:
        - client/**

# ——— Build Jobs ———
check_cdk_build:
  extends: .setup_template
  stage: build
  needs:
    - install_cdk_dependencies
  script:
    - echo "Checking CDK Stacks..."
    - npm install -g aws-cdk
    - echo 'CDK Version' "$(cdk --version)"
    - cd cdk
    - cdk ls
    - echo "CDK Stacks checked successfully"
  rules:
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event"'
    - if: '$CI_COMMIT_BRANCH == "main"'
      changes:
        - cdk/**

check_web_app_build:
  extends: .setup_template
  stage: build
  needs:
    - install_web_app_dependencies
  script:
    - echo "Building Web App..."
    - cd client
    - npm run build
    - echo "App built successfully"
  artifacts:
    paths:
      - client/.svelte-kit/output
  rules:
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event"'
    - if: '$CI_COMMIT_BRANCH == "main"'
      changes:
        - client/**

# ——— Test Job ———
test_web_app:
  extends: .setup_template
  stage: test
  image: cypress/browsers:latest
  needs:
    - check_web_app_build
  script:
    - echo "Running Cypress with Mochawesome Reporter..."
    - cd client
    - npm ci
    - npm install --no-save cypress-mochawesome-reporter
    - npm run test:e2e
  artifacts:
    when: always
    paths:
      - client/cypress/reports/**/*.html
      - client/cypress/reports/**/*.json
      - client/cypress/screenshots
      - client/cypress/videos
    expire_in: 1 week
  rules:
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event"'
    - if: '$CI_COMMIT_BRANCH == "main"'
      changes:
        - client/**

# ——— Deployment ———
deploy_web_app:
  extends: .setup_template
  stage: deploy
  needs:
    - test_web_app
  script:
    - echo "Preparing GitLab Pages deployment..."
    - mv client/dist public
  artifacts:
    paths:
      - public
  rules:
    - if: '$CI_COMMIT_BRANCH == "main"'
      changes:
        - client/**

```