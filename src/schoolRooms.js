// All room and furniture coordinates use the same world frame as the server.
const SchoolRooms=classroomLayout();
SchoolRooms.live=(room,item)=>!!room?.available?.(item);
