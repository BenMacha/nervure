# PHP packages

| Folder                | Composer package           | Repository read by Packagist                                         |
| --------------------- | -------------------------- | -------------------------------------------------------------------- |
| `symfony-ux-nervure/` | `nervure/symfony`      | [nervurejs/symfony](https://github.com/nervurejs/symfony)           |
| `laravel-nervure/`    | `nervure/laravel` | [nervurejs/laravel](https://github.com/nervurejs/laravel) |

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

Packagist reads a whole repository, not a folder: each folder is copied, with its history, to its own repository (`git subtree split`). The copy is made by the repositories themselves: each package carries `.github/workflows/sync.yml`, which runs every hour in `nervurejs/symfony` and `nervurejs/laravel` with their own `GITHUB_TOKEN`. No personal token is needed.

- `main` of nervure is copied to their `main` branch;
- each release tag of nervure (`v1.2.3`) newer than their last tag is published there as `v1.2.3`, which Packagist turns into a release. The PHP packages follow the version of nervure.

To copy at once, without waiting for the hour: Actions, « Copy from nervure », Run workflow, in each repository.

### Once

1. Create two empty public repositories on GitHub: `nervurejs/symfony` and `nervurejs/laravel`. In their description, say that they are read-only copies and that issues and pull requests go to `nervurejs/nervure`.
2. Push their first `main` by hand: `git push https://github.com/nervurejs/symfony.git "$(git subtree split --prefix=packages/symfony-ux-nervure HEAD):refs/heads/main"`, the same for Laravel. A `GITHUB_TOKEN` may not create workflow files, so this first push, and any push that changes `sync.yml`, is made by a person.
3. On https://packagist.org/packages/submit, submit `https://github.com/nervurejs/symfony`, then `https://github.com/nervurejs/laravel`. Packagist installs its GitHub hook by itself when your Packagist account is connected to GitHub; otherwise add the webhook it shows in each repository.

### Versions

The PHP packages have their own versions (1.x), apart from nervure (0.x). The Laravel package loads the nervure version written in `config/nervure.php` (`version`) from the CDN; the Symfony bundle asks for `nervure ^0.8.0` in `assets/package.json`. Raise them when a nervure release needs it, with a line in the package CHANGELOG.
