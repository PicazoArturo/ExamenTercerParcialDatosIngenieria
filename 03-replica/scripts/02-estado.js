// Muestra el papel de cada servidor del replica set
const st = rs.status();
print("Replica set: " + st.set + "   (consultado desde " + db.hello().me + ")");
st.members.forEach(m => {
  print("  " + m.name.padEnd(14) + m.stateStr.padEnd(26) + "salud=" + m.health +
        (m.electionDate ? "   elegido primario: " + m.electionDate.toISOString() : ""));
});
