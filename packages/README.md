# PHP packages

| Folder                | Composer package           | Repository read by Packagist                                         |
| --------------------- | -------------------------- | -------------------------------------------------------------------- |
| `symfony-ux-nervure/` | `benmacha/ux-nervure`      | [nervurejs/ux-nervure](https://github.com/nervurejs/ux-nervure)           |
| `laravel-nervure/`    | `benmacha/laravel-nervure` | [nervurejs/laravel-nervure](https://github.com/nervurejs/laravel-nervure) |

They are written and tested here, next to nervure. They are not part of the npm package (`files` in `package.json` lists what npm ships).

Documentation: https://nervurejs.github.io/guide/symfony-laravel

## Tests

```bash
docker run --rm -v "$PWD/packages/symfony-ux-nervure:/app" -w /app composer:2 sh -c 'composer install -q && vendor/bin/phpunit'
docker run --rm -v "$PWD/packages/laravel-nervure:/app" -w /app composer:2 sh -c 'composer install -q && vendor/bin/phpunit'
docker run --rm -v "$PWD/packages/symfony-ux-nervure:/code" -w /code ghcr.io/php-cs-fixer/php-cs-fixer:3-php8.3 fix --dry-run --diff
cd packages/symfony-ux-nervure/assets && npm install && npm test   # Stimulus controller
```

The workflow `.github/workflows/packages.yml` runs them on PHP 8.2 and 8.4, with the lowest and the highest dependencies.

## Publishing

Packagist reads a whole repository, not a folder. `.github/workflows/split-packages.yml` copies each folder, with its history, to its own repository (`git subtree split`):

- a push to `main` that changes `packages/` updates the `main` branch of both repositories;
- a tag `ux-nervure-v1.0.0` publishes `v1.0.0` in `nervurejs/ux-nervure`, a tag `laravel-nervure-v1.0.0` publishes `v1.0.0` in `nervurejs/laravel-nervure`.

### Once

1. Create two empty public repositories on GitHub, without README or licence: `nervurejs/ux-nervure` and `nervurejs/laravel-nervure`. In their description, say that they are read-only copies and that issues and pull requests go to `nervurejs/nervure`.
2. Create a fine-grained personal access token (GitHub, Settings, Developer settings): only these two repositories, permission **Contents: Read and write**. Add it to `nervurejs/nervure` as the Actions secret **`PACKAGES_SPLIT_TOKEN`** (Settings, Secrets and variables, Actions).
3. Run the workflow once (Actions, Split PHP packages, Run workflow) or push to `main`: both repositories get their `main` branch.
4. On https://packagist.org/packages/submit, submit `https://github.com/nervurejs/ux-nervure`, then `https://github.com/nervurejs/laravel-nervure`. Packagist installs its GitHub hook by itself when your Packagist account is connected to GitHub; otherwise add the webhook it shows in each repository.
5. Release: `git tag ux-nervure-v1.0.0 && git tag laravel-nervure-v1.0.0 && git push origin --tags`.

When the token expires, replace the secret; nothing else changes.

### Versions

The PHP packages have their own versions (1.x), apart from nervure (0.x). The Laravel package loads the nervure version written in `config/nervure.php` (`version`) from the CDN; the Symfony bundle asks for `nervure ^0.8.0` in `assets/package.json`. Raise them when a nervure release needs it, with a line in the package CHANGELOG.
