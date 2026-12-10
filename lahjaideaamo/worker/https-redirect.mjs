export default {
  fetch(request) {
    const target = new URL(request.url);
    target.protocol = 'https:';
    return Response.redirect(target, 301);
  }
};
