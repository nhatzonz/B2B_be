const { Shop, User } = require("../models");

function normalizeName(name) {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D');
  }

async function createShop(owner_user_id, name, description = ''){
    const owner = await User.findByPk(owner_user_id);
    if(!owner) {
        return {success: false, message : "Tài khoản không tồn tại"}
    }
    const name_normalized = normalizeName(name);
    const shop = await Shop.create({
        owner_user_id: owner_user_id,
        name: name ,
        name_normalized: name_normalized,
        description: description,
        status: 'pending'
    })
    return {success:true, data:shop}

}

module.exports = {
    createShop,
}