module.exports = (app) => {
  const { v4: uuidv4 } = require("uuid");
  const generator = require("generate-password");
  const BaseService = require("@double2chen/double-core").Service.Base(app);
  const normalStatus =
    app.status && app.status.NORMAL !== undefined ? app.status.NORMAL : 1;
  const deleteStatus =
    app.status && app.status.DELETE !== undefined ? app.status.DELETE : 0;

  function buildUserQuery({
    username,
    nickname,
    sex,
    createTimeStart,
    createTimeEnd,
  }) {
    const queryObj = { status: normalStatus };
    if (
      sex !== undefined &&
      sex !== null &&
      sex !== "" &&
      Number(sex) !== -999 &&
      !Number.isNaN(Number(sex))
    ) {
      queryObj.sex = Number(sex);
    }

    const likeValue = (value) =>
      `%${String(value).replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
    let sql = app.extend.database("t_user").where(queryObj);
    if (username) {
      sql = sql.andWhere("username", "like", likeValue(username));
    }
    if (nickname) {
      sql = sql.andWhere("nickname", "like", likeValue(nickname));
    }
    if (createTimeStart) {
      sql = sql.andWhere("create_time", ">=", createTimeStart);
    }
    if (createTimeEnd) {
      sql = sql.andWhere("create_time", "<", createTimeEnd);
    }
    return sql;
  }

  return class UserService extends BaseService {
    /**
     * 创建用户
     * @param {Object} params
     * @param {string} params.username 用户名
     * @param {string} params.nickname 昵称
     * @param {string} params.desc 描述
     * @param {string} params.sex 性别
     * @returns {Promise<string>} 用户ID
     */
    async create({ username, nickname, desc, sex }) {
      const userId = uuidv4().replace(/-/g, "");
      const password = generator.generate({
        length: 8,
        numbers: true,
      });

      await app.extend.database("t_user").insert({
        user_id: userId,
        username,
        password,
        nickname,
        desc: desc || "",
        sex: sex === undefined || sex === "" ? 1 : Number(sex),
        used_space: "",
        status: normalStatus,
      });

      return userId;
    }

    /**
     * 更新用户
     * @param {string} userId 用户ID
     * @param {Object} params
     * @param {string} params.nickname 昵称
     * @param {string} params.desc 描述
     * @param {string} params.sex 性别
     * @returns {Promise<string>} 用户ID
     */
    async update(userId, { nickname, desc, sex }) {
      const updateObj = {};
      if (nickname) {
        updateObj.nickname = nickname;
      }
      if (desc !== undefined) {
        updateObj.desc = desc || "";
      }
      if (sex !== undefined && sex !== null && sex !== "") {
        updateObj.sex = Number(sex);
      }
      if (!Object.keys(updateObj).length) {
        return userId;
      }

      await app.extend.database("t_user").update(updateObj).where({
        user_id: userId,
      });

      return userId;
    }

    /**
     * 删除用户
     * @param {string} userId 用户ID
     * @returns {Promise<string>} 用户ID
     */
    async delete(userId) {
      await app.extend
        .database("t_user")
        .update({
          status: deleteStatus,
        })
        .where({
          user_id: userId,
        });

      return userId;
    }

    async get(userId) {
      const result = await app.extend
        .database("t_user")
        .where({
          user_id: userId,
          status: app.extend.status.NORMAL,
        })
        .first();
      return result ?? {};
    }

    /**
     * 获取用户列表
     * @param {Object} params
     * @param {string} params.username 用户名
     * @param {string} params.nickname 昵称
     * @param {string} params.sex 性别
     * @param {string} params.createTimeStart 创建时间开始
     * @param {string} params.createTimeEnd 创建时间结束
     * @param {number} params.page 页码
     * @param {number} params.size 每页条数
     * @returns {Promise<Array>} 用户列表
     */
    async getList({
      username,
      nickname,
      sex,
      createTimeStart,
      createTimeEnd,
      page,
      size,
    }) {
      const pageNum = Number(page) > 0 ? Number(page) : 1;
      const sizeNum = Number(size) > 0 ? Number(size) : 10;
      const offset = (pageNum - 1) * sizeNum;

      return buildUserQuery({
        username,
        nickname,
        sex,
        createTimeStart,
        createTimeEnd,
      })
        .select("user_id", "username", "nickname", "sex", "desc", "status")
        .limit(sizeNum)
        .offset(offset);
    }

    async getListTotal({
      username,
      nickname,
      sex,
      createTimeStart,
      createTimeEnd,
    }) {
      const row = await buildUserQuery({
        username,
        nickname,
        sex,
        createTimeStart,
        createTimeEnd,
      })
        .count({ total: "*" })
        .first();

      return Number(row?.total || 0);
    }

    /**
     * 根据用户名和密码获取用户信息
     * @param {Object} ctx
     * @param {string} ctx.request.body.username 用户名
     * @param {string} ctx.request.body.password 密码
     * @returns {Promise<void>}
     */

    async getByUsernameAndPassword({ username, password }) {
      const res = await app.extend
        .database("t_user")
        .select("*")
        .where({
          username,
          password,
          status: app.extend.status.NORMAL,
        })
        .limit(1);

      return res[0];
    }
  };
};
