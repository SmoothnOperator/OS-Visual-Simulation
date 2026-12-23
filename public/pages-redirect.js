(function () {
  var host = window.location.hostname || '';
  var isGithubPages = host === 'github.io' || host.endsWith('.github.io');
  var pathname = window.location.pathname || '';
  if (isGithubPages && !pathname.endsWith('standalone.html')) {
    var basePath = pathname.replace(/\/(?:index\.html)?$/, '').replace(/\/+$/, '');
    window.location.replace(basePath + '/standalone.html');
  }
})();
