'use strict';

var gulp = require('gulp');
var fs = require('fs');
var path = require('path');
var Transform = require('stream').Transform;
var concat = require('gulp-concat');
var uglify = require('gulp-uglify');
var cleanCSS = require('gulp-clean-css');

// Inline each directive's HTML template: replaces templateUrl: './x.html'
// with template: '<the minified contents of x.html>', so the built file
// needs no extra requests.
function embedTemplates() {
  return new Transform({
    objectMode: true,
    transform: function (file, encoding, done) {
      if (file.isBuffer()) {
        var source = file.contents.toString().replace(
          /templateUrl:\s*(['"])([^'"]+\.html)\1/g,
          function (match, quote, url) {
            var html = fs.readFileSync(path.join(path.dirname(file.path), url), 'utf8')
              .replace(/\s+/g, ' ')
              .replace(/> </g, '><')
              .trim();
            return 'template: ' + JSON.stringify(html);
          }
        );
        file.contents = Buffer.from(source);
      }
      done(null, file);
    }
  });
}

function js() {
  return gulp.src(['src/datetime-input.js', 'src/date-input.js', 'src/time-input.js'])
    .pipe(embedTemplates())
    .pipe(uglify())
    .pipe(concat('datetime-inputs.min.js'))
    .pipe(gulp.dest('./dist'));
}

function css() {
  return gulp.src(['src/datetime-input.css', 'src/date-input.css', 'src/time-input.css'])
    .pipe(cleanCSS())
    .pipe(concat('datetime-inputs.min.css'))
    .pipe(gulp.dest('./dist'));
}

var build = gulp.parallel(js, css);

function watch() {
  return gulp.watch('src/**/*.+(js|html|css)', build);
}

exports.js = js;
exports.css = css;
exports.build = build;
exports.watch = watch;
exports.default = build;
