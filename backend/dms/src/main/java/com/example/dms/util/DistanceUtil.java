package com.example.dms.util;

import java.util.HashMap;
import java.util.Map;

public class DistanceUtil {

    // All 38 Tamil Nadu districts with lat/lng
    private static final Map<String, double[]> TN_DISTRICTS = new HashMap<>();

    static {
        TN_DISTRICTS.put("Chennai",       new double[]{13.0827, 80.2707});
        TN_DISTRICTS.put("Coimbatore",    new double[]{11.0168, 76.9558});
        TN_DISTRICTS.put("Madurai",       new double[]{9.9252,  78.1198});
        TN_DISTRICTS.put("Tiruchirappalli", new double[]{10.7905, 78.7047});
        TN_DISTRICTS.put("Salem",         new double[]{11.6643, 78.1460});
        TN_DISTRICTS.put("Tirunelveli",   new double[]{8.7139,  77.7567});
        TN_DISTRICTS.put("Vellore",       new double[]{12.9165, 79.1325});
        TN_DISTRICTS.put("Erode",         new double[]{11.3410, 77.7172});
        TN_DISTRICTS.put("Thoothukudi",   new double[]{8.7642,  78.1348});
        TN_DISTRICTS.put("Thanjavur",     new double[]{10.7870, 79.1378});
        TN_DISTRICTS.put("Dindigul",      new double[]{10.3624, 77.9695});
        TN_DISTRICTS.put("Tiruppur",      new double[]{11.1085, 77.3411});
        TN_DISTRICTS.put("Ranipet",       new double[]{12.9331, 79.3337});
        TN_DISTRICTS.put("Kancheepuram",  new double[]{12.8333, 79.7000});
        TN_DISTRICTS.put("Tiruvannamalai",new double[]{12.2253, 79.0747});
        TN_DISTRICTS.put("Villupuram",    new double[]{11.9395, 79.4942});
        TN_DISTRICTS.put("Cuddalore",     new double[]{11.7480, 79.7714});
        TN_DISTRICTS.put("Nagapattinam",  new double[]{10.7672, 79.8449});
        TN_DISTRICTS.put("Tiruvarur",     new double[]{10.7731, 79.6364});
        TN_DISTRICTS.put("Pudukkottai",   new double[]{10.3797, 78.8201});
        TN_DISTRICTS.put("Sivaganga",     new double[]{9.8477,  78.4800});
        TN_DISTRICTS.put("Ramanathapuram",new double[]{9.3639,  78.8395});
        TN_DISTRICTS.put("Virudhunagar",  new double[]{9.5851,  77.9624});
        TN_DISTRICTS.put("Theni",         new double[]{10.0105, 77.4770});
        TN_DISTRICTS.put("Namakkal",      new double[]{11.2195, 78.1673});
        TN_DISTRICTS.put("Krishnagiri",   new double[]{12.5186, 78.2137});
        TN_DISTRICTS.put("Dharmapuri",    new double[]{12.1277, 78.1582});
        TN_DISTRICTS.put("Kallakurichi",  new double[]{11.7380, 78.9596});
        TN_DISTRICTS.put("Ariyalur",      new double[]{11.1422, 79.0760});
        TN_DISTRICTS.put("Perambalur",    new double[]{11.2330, 78.8814});
        TN_DISTRICTS.put("Karur",         new double[]{10.9601, 78.0766});
        TN_DISTRICTS.put("Nilgiris",      new double[]{11.4916, 76.7337});
        TN_DISTRICTS.put("Tenkasi",       new double[]{8.9596,  77.3152});
        TN_DISTRICTS.put("Chengalpattu",  new double[]{12.6921, 79.9750});
        TN_DISTRICTS.put("Tirupattur",    new double[]{12.4963, 78.5631});
        TN_DISTRICTS.put("Mayiladuthurai",new double[]{11.1035, 79.6511});
        TN_DISTRICTS.put("Kanyakumari",   new double[]{8.0883,  77.5385});
        TN_DISTRICTS.put("Tiruvallur",    new double[]{13.1434, 79.9079});
    }

    public static Map<String, double[]> getDistricts() {
        return TN_DISTRICTS;
    }

    // Haversine formula — returns distance in km
    public static double calculateDistance(String from, String to) {
        double[] fromCoords = TN_DISTRICTS.get(from);
        double[] toCoords   = TN_DISTRICTS.get(to);

        if (fromCoords == null || toCoords == null) return 0.0;

        double lat1 = Math.toRadians(fromCoords[0]);
        double lon1 = Math.toRadians(fromCoords[1]);
        double lat2 = Math.toRadians(toCoords[0]);
        double lon2 = Math.toRadians(toCoords[1]);

        double dlat = lat2 - lat1;
        double dlon = lon2 - lon1;

        double a = Math.sin(dlat / 2) * Math.sin(dlat / 2)
                 + Math.cos(lat1) * Math.cos(lat2)
                 * Math.sin(dlon / 2) * Math.sin(dlon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        // Earth radius in km
        return Math.round(6371 * c * 10.0) / 10.0;
    }
}