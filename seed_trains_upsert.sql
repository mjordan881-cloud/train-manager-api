INSERT INTO drummac_ops.train_consists
(train_number, route_name, origin, destination, depart_time, arrive_time, direction, latitude, longitude, status)
VALUES
-- San Joaquins (northbound)
('702','San Joaquins','Sacramento, CA','Bakersfield, CA','06:26','11:57','southbound',38.5816,-121.4944,'active'),
('710','San Joaquins','Oakland Jack London Sq, CA','Bakersfield, CA','07:36','13:57','southbound',37.7955,-122.276,'active'),
('712','San Joaquins','Oakland Jack London Sq, CA','Bakersfield, CA','09:36','15:57','southbound',37.7955,-122.276,'active'),
('714','San Joaquins','Oakland Jack London Sq, CA','Bakersfield, CA','11:36','17:57','southbound',37.7955,-122.276,'active'),
('716','San Joaquins','Oakland Jack London Sq, CA','Bakersfield, CA','13:36','19:57','southbound',37.7955,-122.276,'active'),
('718','San Joaquins','Oakland Jack London Sq, CA','Bakersfield, CA','17:36','23:57','southbound',37.7955,-122.276,'active'),

-- San Joaquins (southbound)
('703','San Joaquins','Bakersfield, CA','Sacramento, CA','18:12','23:35','northbound',35.3733,-119.0187,'active'),
('711','San Joaquins','Bakersfield, CA','Oakland Jack London Sq, CA','04:12','10:28','northbound',35.3733,-119.0187,'active'),
('713','San Joaquins','Bakersfield, CA','Oakland Jack London Sq, CA','08:12','14:28','northbound',35.3733,-119.0187,'active'),
('715','San Joaquins','Bakersfield, CA','Oakland Jack London Sq, CA','12:12','18:28','northbound',35.3733,-119.0187,'active'),
('717','San Joaquins','Bakersfield, CA','Oakland Jack London Sq, CA','14:12','20:31','northbound',35.3733,-119.0187,'active'),
('719','San Joaquins','Bakersfield, CA','Oakland Jack London Sq, CA','16:12','22:30','northbound',35.3733,-119.0187,'active'),

-- Capitol Corridor (weekday examples)
('520','Capitol Corridor','Oakland Jack London Sq, CA','Sacramento, CA','05:12','07:10','eastbound',37.7955,-122.276,'active'),
('522','Capitol Corridor','Oakland Jack London Sq, CA','Sacramento, CA','06:12','08:10','eastbound',37.7955,-122.276,'active'),
('524','Capitol Corridor','San Jose, CA','Sacramento, CA','06:18','09:22','eastbound',37.3382,-121.8863,'active'),
('526','Capitol Corridor','Oakland Jack London Sq, CA','Sacramento, CA','08:29','10:28','eastbound',37.7955,-122.276,'active'),
('528','Capitol Corridor','San Jose, CA','Sacramento, CA','08:48','11:57','eastbound',37.3382,-121.8863,'active'),
('532','Capitol Corridor','San Jose, CA','Sacramento, CA','11:05','14:16','eastbound',37.3382,-121.8863,'active'),
('534','Capitol Corridor','Oakland Jack London Sq, CA','Sacramento, CA','14:12','16:10','eastbound',37.7955,-122.276,'active'),
('536','Capitol Corridor','Oakland Jack London Sq, CA','Sacramento, CA','15:12','17:16','eastbound',37.7955,-122.276,'active'),
('538','Capitol Corridor','San Jose, CA','Auburn, CA','14:55','19:06','eastbound',37.3382,-121.8863,'active'),
('540','Capitol Corridor','Oakland Jack London Sq, CA','Sacramento, CA','16:42','18:41','eastbound',37.7955,-122.276,'active'),
('542','Capitol Corridor','San Jose, CA','Sacramento, CA','16:05','19:10','eastbound',37.3382,-121.8863,'active'),
('544','Capitol Corridor','San Jose, CA','Sacramento, CA','17:05','20:12','eastbound',37.3382,-121.8863,'active'),
('546','Capitol Corridor','San Jose, CA','Sacramento, CA','18:05','21:10','eastbound',37.3382,-121.8863,'active'),
('548','Capitol Corridor','Oakland Jack London Sq, CA','Sacramento, CA','20:12','22:18','eastbound',37.7955,-122.276,'active'),

-- Sample reverse (westbound)
('521','Capitol Corridor','Sacramento, CA','San Jose, CA','04:10','07:15','westbound',38.5816,-121.4944,'active'),
('523','Capitol Corridor','Sacramento, CA','San Jose, CA','05:10','08:14','westbound',38.5816,-121.4944,'active'),
('525','Capitol Corridor','Sacramento, CA','Oakland Jack London Sq, CA','06:10','08:04','westbound',38.5816,-121.4944,'active'),
('527','Capitol Corridor','Sacramento, CA','San Jose, CA','06:43','09:53','westbound',38.5816,-121.4944,'active'),
('529','Capitol Corridor','Auburn, CA','San Jose, CA','06:35','10:45','westbound',38.8966,-121.0769,'active'),
('531','Capitol Corridor','Sacramento, CA','Oakland Jack London Sq, CA','08:55','10:49','westbound',38.5816,-121.4944,'active'),
('535','Capitol Corridor','Sacramento, CA','Oakland Jack London Sq, CA','09:55','11:50','westbound',38.5816,-121.4944,'active'),
('537','Capitol Corridor','Sacramento, CA','Oakland Jack London Sq, CA','10:55','12:52','westbound',38.5816,-121.4944,'active')
ON CONFLICT (train_number) DO UPDATE
SET route_name = EXCLUDED.route_name,
    origin = EXCLUDED.origin,
    destination = EXCLUDED.destination,
    depart_time = EXCLUDED.depart_time,
    arrive_time = EXCLUDED.arrive_time,
    direction = EXCLUDED.direction,
    latitude = EXCLUDED.latitude,
    longitude = EXCLUDED.longitude,
    status = EXCLUDED.status,
    updated_at = NOW();
