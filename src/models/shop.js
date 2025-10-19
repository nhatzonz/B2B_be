const {DataTypes} = require('sequelize');

module.exports = (sequelize) =>{
    const Shop = sequelize.define('Shop',{
        id:{
            type: DataTypes.BIGINT,
            autoIncrement: true,
            primaryKey: true,
            unsigned: true,
        },
        ownerowner_user_id: {
            type: DataTypes.BIGINT,
            unsigned: true,
        },
        name: {
            type: DataTypes.STRING(255),
            allowNull: true,
          },
          name_normalized: {
            type: DataTypes.STRING(255),
            allowNull: true,
          },
          slug: {
            type: DataTypes.STRING(255),
            unique: true,
          },
          domain: {
            type: DataTypes.STRING(100),
            unique: true,
          },
          description: {
            type: DataTypes.TEXT,
            allowNull: true,
          },
          logo_url: {
            type: DataTypes.STRING(1000),
            allowNull: true,
          },
          banner_url: {
            type: DataTypes.STRING(1000),
            allowNull: true,
          },
          facebook_url: {
            type: DataTypes.STRING(1000),
            allowNull: true,
          },
          instagram_url: {
            type: DataTypes.STRING(1000),
            allowNull: true,
          },
          youtube_url: {
            type: DataTypes.STRING(1000),
            allowNull: true,
          },
          tiktok_url: {
            type: DataTypes.STRING(1000),
            allowNull: true,
          },
          status: {
            type: DataTypes.ENUM('pending', 'active', 'rejected', 'inactive'),
            defaultValue: 'pending',
          },
          isDeleted: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            field: 'isDeleted'
          },
          created_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
          },
          deleted_at: {
            type: DataTypes.DATE,
            allowNull: true,
          },
          updated_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
          },
    }, {
        tableName: 'shops',
        timestamps: true,
        freezeTableName: true, 
        underscored: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
    })

    Shop.associate = (models)=> {
        Shop.belongsTo(models.User, {
            foreignKey: 'owner_user_id',
            as:'owner',
            onDelete: 'SET NULL'
        });   
    }
    return Shop;
};
