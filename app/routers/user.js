module.exports = (app, router) => {
  const userController = app.controllers.user;
  router.post('/api/user',userController.create.bind(userController));
  router.get('/api/user/list',userController.getList.bind(userController));
  router.put('/api/user/:userId',userController.update.bind(userController));
  router.delete('/api/user/:userId',userController.delete.bind(userController));
  router.get('/api/user/:userId',userController.get.bind(userController));
}