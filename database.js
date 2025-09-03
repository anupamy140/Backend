import mysql from 'mysql2/promise';
const dbConfig ={
    host :process.env.DB_HOST || 'localhost',
    user :process.env.DB_USER || 'root',
    password :process.env.DB_PASSWORD || 'my-secret-pw',
    database :process.env.DB_NAME || 'mydb',
    port :process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
};

const pool = mysql.createPool(dbConfig);
async function testConnection(){
    try {
        const connection = await pool.getConnection();
        console.log("Database connected successfully");
        connection.release();
    } catch (error) {
        console.error("Error connecting to the database:", error);
    }
}
export  {pool, testConnection};
