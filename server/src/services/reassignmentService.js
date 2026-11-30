const areaDistance = {
  Adajan: { Adajan: 0, Pal: 2, Vesu: 10, Katargam: 8, Udhna: 12 },
  Pal: { Adajan: 2, Pal: 0, Vesu: 9, Katargam: 9, Udhna: 13 },
  Vesu: { Adajan: 10, Pal: 9, Vesu: 0, Katargam: 16, Udhna: 8 },
  Katargam: { Adajan: 8, Pal: 9, Vesu: 16, Katargam: 0, Udhna: 11 },
  Udhna: { Adajan: 12, Pal: 13, Vesu: 8, Katargam: 11, Udhna: 0 }
};

function distanceBetweenAreas(fromArea, toArea) {
  return areaDistance[fromArea]?.[toArea] ?? (fromArea === toArea ? 0 : 15);
}

export function recommendDeliveryBoys({ absentEmployee, candidates, workloadByEmployeeId, parcelCount }) {
  return candidates
    .filter((employee) => employee._id !== absentEmployee._id)
    .filter((employee) => employee.employmentStatus === 'Active' && employee.attendanceStatus === 'Present')
    .map((employee) => {
      const currentLoad = workloadByEmployeeId[String(employee._id)] || 0;
      const capacity = employee.capacity || 40;
      const spareCapacity = Math.max(capacity - currentLoad, 0);
      const distanceKm = distanceBetweenAreas(absentEmployee.area, employee.area);
      const workloadScore = spareCapacity / capacity;
      const distanceScore = Math.max(0, 1 - distanceKm / 20);
      const score = Number((workloadScore * 60 + distanceScore * 40).toFixed(2));

      return {
        employee,
        currentLoad,
        capacity,
        spareCapacity,
        distanceKm,
        recommendedParcels: Math.min(spareCapacity, parcelCount),
        score
      };
    })
    .filter((item) => item.spareCapacity > 0)
    .sort((a, b) => b.score - a.score);
}

