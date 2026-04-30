import express from "express";
import { conn } from "../dbconnect";
import { Trip } from "../model/trip";
import mysql from "mysql2";

export const router = express.Router();

router.get("/", async(req, res) => {
    // conn.query("select * from trip", (err, result, fields) => {
    //     res.json(result);
    // });
    try {
        // 2. ใช้ await แทน callback
        const [result] = await conn.query("select * from trip"); 
        let trips : Trip[] = result as Trip[];
        res.json(trips);
    } catch (err) {
        res.status(500).json(err);
    }
});

router.get("/:id", async (req, res) => {
    // const id = req.params.id;
    // conn.query("select * from trip where idx = ?", [id],(err, result, fields) => {
    // res.json(result);
    // });
    // res.send("Get in trip.ts id: " + id);
    const id = req.params.id;

    try {
        // 2. ใช้ await และรับค่าแบบ destructuring [result]
        const [result] = await conn.query("select * from trip where idx = ?", [id]);

        // 3. ส่งข้อมูลกลับเพียงครั้งเดียว (เลือกส่งข้อมูลจากฐานข้อมูล)
        res.json(result);

        // หมายเหตุ: บรรทัด res.send ด้านล่างต้องลบทิ้ง เพราะเราส่ง res.json ไปแล้ว
    } catch (error) {
        console.error(error);
        res.status(500).send("Database Error");
    }
});

router.post("/", async (req, res) => {
  try {
    let trip: Trip = req.body;
    console.log(req.body);
    let sql =
      "INSERT INTO `trip`(`name`, `country`, `destinationid`, `coverimage`, `detail`, `price`, `duration`) VALUES (?,?,?,?,?,?,?)";
    const [result] = await conn.query(sql, [
      trip.name,
      trip.country,
      trip.destinationid,
      trip.coverimage,
      trip.detail,
      trip.price,
      trip.duration,
    ]);
    const insertResult = result as any;
    res.status(201).json({
      affected_row: insertResult.affectedRows,
      last_idx: insertResult.insertId
    });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/search/fields", async (req, res) => {
  try {
    // 1. ดึงค่าจาก Query string (เช่น ?id=1&name=ทะเล)
    const { id, name } = req.query;

    // 2. ใช้ await ในการรอผลลัพธ์จากฐานข้อมูล
    // หมายเหตุ: รับค่าเป็น [result] เพราะ mysql2/promise คืนค่าเป็น Array 2 ชุด
    const [result] = await conn.query(
      "SELECT * FROM trip WHERE (idx = ?) OR (name LIKE ?)",
      [id, `%${name}%`]
    );

    // 3. ส่งผลลัพธ์กลับ
    res.json(result);
  } catch (err) {
    // 4. จัดการ Error (แทนการใช้ throw err ซึ่งจะทำให้ Server พัง)
    console.error(err);
    res.status(500).json({ error: "Database error occurred" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    let id = req.params.id;
    const [result] = await conn.query("DELETE FROM trip WHERE idx = ?", [id]);
    const deleteResult = result as any;
    if (deleteResult.affectedRows === 0) {
      return res.status(404).json({ error: "Trip not found" });
    }
    res.status(200).json({ affected_row: deleteResult.affectedRows });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:id", async (req, res) => {
  // Get the id from the request parameters
  let id = +req.params.id;
  // Serialize the request body to Trip object
  let trip: Trip = req.body;
  //ไปหาข้อมูลทั้งหมดของ id นี้มาก่อน
  let sql = mysql.format("select * from trip where idx = ?", [id]);
  // Execute the query and get the result
  let [response] = await conn.query(sql);
  let result = response as Trip[];
  // ลองดูข้อมูลที่ได้มา
//   console.log(JSON.stringify(result));

  if (result.length > 0) {
    //นำข้อมูลที่ได้มาแปลงเป็นโมเดลแบบ Trip
    let tripOriginal = result[0] as Trip;
    console.log(tripOriginal);

    // Merge the original trip data with the new trip data
    //นำข้อมูลที่ถูกส่งมาใหม่ใส่เข้าไป
    //trip ที่ส่งข้อมูลเข้ามา นำไปใส่แทนใน tripOriginal
    let updateTrip = { ...tripOriginal, ...trip };
    // console.log("updateTrip");
    // console.log(updateTrip);

    sql =
      "update  `trip` set `name`=?, `country`=?, `destinationid`=?, `coverimage`=?, `detail`=?, `price`=?, `duration`=? where `idx`=?";
    sql = mysql.format(sql, [
      updateTrip.name,
      updateTrip.country,
      updateTrip.destinationid,
      updateTrip.coverimage,
      updateTrip.detail,
      updateTrip.price,
      updateTrip.duration,
      id,
    ]);
    const [records] = await conn.query(sql);
    const updateResult = records as any;
    res.status(201).json({ affected_row: updateResult.affectedRows });
  } else {
    res.status(404).json({ message: "Trip not found" });
  }
});

//jwt เหมือนบัตรผ่านในการเรียกเส้น api 
