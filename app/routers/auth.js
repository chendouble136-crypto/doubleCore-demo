module.exports = (app, router) => {
  const { auth: authController } = app.controllers;
  router.post("/api/auth/login", authController.login.bind(authController));
  router.post("/api/auth/logout", authController.logout.bind(authController));
};
