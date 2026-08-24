(function () {
  const config = window.SUPABASE_CONFIG || {};
  const ready = Boolean(config.url && config.publishableKey && window.supabase);
  const client = ready ? window.supabase.createClient(config.url, config.publishableKey) : null;

  function publicUrl(bucket, path) {
    return path && client ? client.storage.from(bucket).getPublicUrl(path).data.publicUrl : "";
  }

  async function getPublicVehicles() {
    if (!client) return { data: [], error: new Error("Supabase não configurado.") };
    const result = await client.from("vehicles")
      .select("*, vehicle_images(id, storage_path, alt_text, position, is_primary)")
      .eq("status", "ativo")
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false });
    if (result.data) result.data.forEach(vehicle => {
      vehicle.vehicle_images = (vehicle.vehicle_images || []).sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.position - b.position);
    });
    return result;
  }

  async function getSiteImages() {
    if (!client) return { data: [], error: new Error("Supabase não configurado.") };
    return client.from("site_images").select("*");
  }

  window.CarSerraSupabase = { client, ready, publicUrl, getPublicVehicles, getSiteImages };
})();
