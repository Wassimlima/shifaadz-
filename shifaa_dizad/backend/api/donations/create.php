<?php
require_once __DIR__ . '/../../utils/cors.php';
require_once __DIR__ . '/../../utils/response.php';
require_once __DIR__ . '/../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') sendError('Method not allowed', 405);
$body = getBody();
$required = ['item_name','item_name_ar','wilaya','city','donor_name','condition','category'];
foreach ($required as $f) { if (empty($body[$f])) sendError("$f is required"); }

$db = getDB();
$stmt = $db->prepare("INSERT INTO donations (item_name,item_name_ar,description,wilaya,city,donor_name,`condition`,category) VALUES (?,?,?,?,?,?,?,?)");
$desc = $body['description'] ?? null;
$stmt->bind_param('ssssssss', $body['item_name'],$body['item_name_ar'],$desc,$body['wilaya'],$body['city'],$body['donor_name'],$body['condition'],$body['category']);
$stmt->execute();
$id = $db->insert_id;
$donation = $db->query("SELECT * FROM donations WHERE id=$id")->fetch_assoc();
$db->close();
sendJSON($donation, 201);
