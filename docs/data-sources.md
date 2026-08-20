# 地理数据来源

## Natural Earth Admin 1

东亚一级行政区轮廓取自 Natural Earth 10m Admin 1 – States, Provinces 5.1.1。Natural Earth 的矢量与栅格地图数据属于公有领域，可用于个人、教育和商业项目。

- 说明页：https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/
- 使用条款：https://www.naturalearthdata.com/about/
- 下载地址：https://naciscdn.org/naturalearth/10m/cultural/ne_10m_admin_1_states_provinces.zip
- 下载日期：2026-08-20
- 原始 ZIP SHA-256：`efc59726337323058f9446210adc96673179cd344e053666ee3d28cb58ba2b05`
- 加工工具：`mapshaper@0.7.50`
- 输出文件：`src/assets/east-asia-admin1-10m.json`
- 输出大小：`192118` 字节
- 输出 SHA-256：`11e3876bdcdc6e82b5260113a98f710788535b056fb9914da9cbd6394fa43646`

`adm0_a3` 是最终资产唯一保留的属性，只用于提取同一国家内部的一级行政区共享边界；网页不显示行政区名称。

```bash
curl -L https://naciscdn.org/naturalearth/10m/cultural/ne_10m_admin_1_states_provinces.zip -o /private/tmp/ne_10m_admin_1_states_provinces-5.1.1.zip
shasum -a 256 /private/tmp/ne_10m_admin_1_states_provinces-5.1.1.zip
unzip -q /private/tmp/ne_10m_admin_1_states_provinces-5.1.1.zip -d /private/tmp/ne-admin1-5.1.1
pnpm dlx mapshaper@0.7.50 /private/tmp/ne-admin1-5.1.1/ne_10m_admin_1_states_provinces.shp -clip bbox=95,8,145,50 -filter-fields adm0_a3 -simplify 15% keep-shapes -rename-layers admin1 -o format=topojson /private/tmp/east-asia-admin1-10m.json
cp /private/tmp/east-asia-admin1-10m.json src/assets/east-asia-admin1-10m.json
node scripts/validate-map-assets.mjs --source /private/tmp/ne_10m_admin_1_states_provinces-5.1.1.zip
```

海岸和国家边界使用项目依赖 `world-atlas@2.0.2` 的 `countries-10m.json`。World Atlas 同样由 Natural Earth 数据构建。

