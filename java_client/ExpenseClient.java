import java.sql.*;

public class ExpenseClient {
    public static void main(String[] args) {
        String url = "jdbc:postgresql://localhost:5432/finance_db";
        String user = "postgres";
        String password = "yourpassword";

        try (Connection conn = DriverManager.getConnection(url, user, password)) {
            System.out.println("Connected to PostgreSQL successfully!");

            // 1. Call Stored Procedure Add_Expense
            String callProc = "CALL add_expense(?, ?, ?, ?::DATE, ?)";
            try (CallableStatement cstmt = conn.prepareCall(callProc)) {
                cstmt.setInt(1, 1);       // user_id
                cstmt.setInt(2, 2);       // category_id
                cstmt.setDouble(3, 40.50); // amount
                cstmt.setString(4, "2024-03-10"); // date
                cstmt.setString(5, "Taxi fare via JDBC");
                
                cstmt.execute();
                System.out.println("Expense added via Stored Procedure!");
            }

            // 2. Call Function get_total_expense
            String callFunc = "SELECT get_total_expense(?, ?, ?)";
            try (PreparedStatement ptst = conn.prepareStatement(callFunc)) {
                ptst.setInt(1, 1);
                ptst.setInt(2, 3); // Month
                ptst.setInt(3, 2024); // Year
                
                ResultSet rs = ptst.executeQuery();
                if (rs.next()) {
                    System.out.println("Total Expenses for 03/2024: $" + rs.getDouble(1));
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
    }
}
