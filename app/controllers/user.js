module.exports = (app) => {
  const moment = require("moment");
  const BaseController = require("@double2chen/double-core").Controller.Base(
    app,
  );
  return class UserController extends BaseController {
    /**
     * 创建用户
     * @param {Object} ctx
     * @param {string} ctx.request.body.username 用户名
     * @param {string} ctx.request.body.nickname 昵称
     * @param {string} ctx.request.body.desc 描述
     * @param {string} ctx.request.body.sex 性别
     * @returns {Promise<void>}
     */
    async create(ctx) {
      const { username, nickname, desc, sex } = ctx.request.body;

      const { user: userService } = app.services;
      const userId = await userService.create({
        username,
        nickname,
        desc,
        sex,
      });

      this.success(ctx, { user_id: userId });
    }

    /**
     * 更新用户
     * @param {Object} ctx
     * @param {string} ctx.request.params.user_id 用户ID
     * @param {string} ctx.request.body.nickname 昵称
     * @param {string} ctx.request.body.desc 描述
     * @param {string} ctx.request.body.sex 性别
     * @returns {Promise<void>}
     */
    async update(ctx) {
      const { userId } = ctx.params;
      const { nickname, desc, sex } = ctx.request.body;

      const { user: userService } = app.services;
      await userService.update(userId, {
        nickname,
        desc,
        sex,
      });

      this.success(ctx, { user_id: userId });
    }

    /**
     * 删除用户
     * @param {Object} ctx
     * @param {string} ctx.request.params.user_id 用户ID
     * @returns {Promise<void>}
     */

    async delete(ctx) {
      const { userId } = ctx.params;

      const { user: userService } = app.services;
      await userService.delete(userId);

      this.success(ctx, { user_id: userId });
    }

    /**
     * 获取用户信息
     * @param {Object} ctx
     * @param {string} ctx.request.params.user_id 用户ID
     * @returns {Promise<void>}
     */
    async get(ctx) {
      const { userId } = ctx.params;
      try {
        const userInfo = await app.services.user.get(userId);
        userInfo.create_time = moment(userInfo.create_time).format(
          "YYYY-MM-DD HH:mm:ss",
        );
        this.success(ctx, userInfo);
      } catch (error) {
        this.fail(ctx, error.message);
      }
    }

    /**
     * 获取用户列表
     * @param {Object} ctx
     * @param {string} ctx.request.query.username 用户名
     * @param {string} ctx.request.query.nickname 昵称
     * @param {string} ctx.request.query.sex 性别
     * @param {string} ctx.request.query.create_time_start 创建时间开始
     * @param {string} ctx.request.query.create_time_end 创建时间结束
     * @param {number} ctx.request.query.page 页码
     * @param {number} ctx.request.query.size 每页条数
     * @returns {Promise<void>}
     */
    async getList(ctx) {
      const {
        username,
        nickname,
        sex,
        create_time_start: createTimeStart,
        create_time_end: createTimeEnd,
        page,
        size,
      } = ctx.request.query;

      const { user: userService } = app.services;
      const query = {
        username,
        nickname,
        sex: sex === undefined || sex === "" ? undefined : Number(sex),
        createTimeStart,
        createTimeEnd,
      };

      const [rows, total] = await Promise.all([
        userService.getList({
          ...query,
          page: Number(page) || 1,
          size: Number(size) || 10,
        }),
        userService.getListTotal(query),
      ]);

      const list = (rows || []).map((item) => {
        const { password, ...rest } = item;
        if (rest.create_time) {
          rest.create_time = moment(rest.create_time).format(
            "YYYY-MM-DD HH:mm:ss",
          );
        }
        return rest;
      });

      this.success(ctx, { list, total });
    }
  };
};
