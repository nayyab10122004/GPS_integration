from sqlalchemy import create_engine, text

# Use the user you just created!
DATABASE_URL = 'postgresql://pickdrop_user:securepassword123@localhost:5432/pickdrop_db'

try:
    engine = create_engine(DATABASE_URL)
    with engine.connect() as conn:
        result = conn.execute(text("SELECT PostGIS_Version()"))
        print('✅ Database connected successfully!')
        print(f'📌 PostGIS Version: {result.fetchone()[0]}')
        print('✅ Everything working perfectly!')
except Exception as e:
    print(f'❌ Error: {e}')
    print('💡 Make sure PostgreSQL is running and database exists!')
