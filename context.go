package main

import (
	"math"
	"regexp"
	"strings"

	pb "zg-sc-telemetry/gen/telemetry"
)

// ---------- v4.0.5 shared context resolution ----------
//
// A missing vehicle frame only means the game did not send vehicle telemetry.
// It does NOT mean the player is on foot: passengers and crew in ship seats,
// and drivers of ground vehicles (SC 5.0 often sends vehicle:null there), are
// SEATED. The resolver keeps these facts separate:
//   - actor locomotion (ON_FOOT / EVA / SEATED)
//   - seat role (crew role + seat name)
//   - vehicle identity (vehicle frame, or the SCItem seat-name fallback)
//   - whether actual vehicle telemetry is available
//   - operator mode (MINING / SALVAGE / TURRET ...), only when the game reports it

type ContextOut struct {
	Locomotion          string `json:"locomotion"`
	Seated              bool   `json:"seated"`
	SeatRole            string `json:"seatRole,omitempty"`
	CrewRole            string `json:"crewRole,omitempty"`
	OperatorMode        string `json:"operatorMode,omitempty"`
	VehicleName         string `json:"vehicleName,omitempty"`
	VehicleFromSeat     bool   `json:"vehicleFromSeat,omitempty"`
	HasVehicleTelemetry bool   `json:"hasVehicleTelemetry"`
	Ground              bool   `json:"ground"`
	Mode                string `json:"mode"`
}

// contractCache follows ActorContract.revision (details are sent once per revision).
type contractCache struct {
	details  *pb.ContractDetails
	revision uint32
	have     bool
	pending  bool
}

func (c *contractCache) reset() {
	if c == nil {
		return
	}
	c.details = nil
	c.revision = 0
	c.have = false
	c.pending = false
}

// Ground vehicles & hoverbikes. Short/ambiguous tokens are bounded so spaceships
// never false-match (e.g. RSI Constellation, MISC Razor). Mirrors ZG_GROUND_RE in web/common.js.
var groundHintRe = regexp.MustCompile(`(CYCLONE|TMBL|(^|[_\s])NOVA|STORM|URSA|NURSA|LYNX|(^|[_\s])PTV([_\s]|$)|(^|[_\s])STV([_\s]|$)|(^|[_\s])ROC([^K]|$)|(^|[_\s])MTC([_\s]|$)|MULE|DRAGONFLY|(^|[_\s])NOX([_\s]|$)|HOVERQUAD|(^|[_\s])X1([_\s]|$)|(^|[_\s])G12|PULSE|RANGER|BALLISTA|SPARTAN|CENTURION|(^|[_\s])ATLAS|(^|[_\s])GRIN|GROUND|BUGGY|ROVER|BIKE|(^|[_\s])CSV([_\s]|$)|TANK)`)

func matchesGroundHint(s string) bool {
	u := strings.ToUpper(strings.TrimSpace(s))
	if u == "" {
		return false
	}
	return groundHintRe.MatchString(u)
}

var seatMfgCodes = map[string]string{
	"TMBL": "Tumbril", "GRIN": "Greycat", "DRAK": "Drake", "ORIG": "Origin", "RSI": "RSI",
	"ANVL": "Anvil", "AEGS": "Aegis", "CRUS": "Crusader", "MISC": "MISC", "MRAI": "Mirai",
	"ARGO": "Argo", "CNOU": "Consolidated Outland", "XNAA": "Aopoa", "AOPOA": "Aopoa",
	"ESPR": "Esperia", "BANU": "Banu", "VNCL": "Vanduul", "KRIG": "Kruger", "GAMA": "Gatac",
}

type seatIdentity struct {
	FullName string
	Role     string
	IsGround bool
}

var (
	seatPrefixRe  = regexp.MustCompile(`^([A-Za-z0-9]+)_(.+)$`)
	seatMarkerRe  = regexp.MustCompile(`(?i)^(.*?)_(?:SCItem_|Cockpit_)?Seat(?:_(.*))?$`)
	seatCockpitRe = regexp.MustCompile(`(?i)^(.*?)_Cockpit(?:_(.*))?$`)
	seatStripRe   = regexp.MustCompile(`(?i)_(SCItem|Cockpit)$`)
	digits4Re     = regexp.MustCompile(`\d{4,}`)
	allDigitsRe   = regexp.MustCompile(`^\d+$`)
	hasDigitRe    = regexp.MustCompile(`\d`)
	underscoresRe = regexp.MustCompile(`_+`)
)

func prettyToken(t string) string {
	if t == "" {
		return ""
	}
	if hasDigitRe.MatchString(t) || isKeepWord(t) {
		return strings.ToUpper(t)
	}
	r := []rune(strings.ToLower(t))
	return strings.ToUpper(string(r[0])) + string(r[1:])
}

func isKeepWord(t string) bool {
	switch strings.ToUpper(t) {
	case "STV", "PTV", "ROC", "MTC", "CSV", "TR", "AA", "MT", "RC", "RN", "XL", "LX":
		return true
	}
	return false
}

func roleLabel(r string) string {
	s := strings.TrimSpace(underscoresRe.ReplaceAllString(r, " "))
	if s == "" {
		return ""
	}
	parts := strings.Fields(s)
	for i, w := range parts {
		r := []rune(strings.ToLower(w))
		parts[i] = strings.ToUpper(string(r[0])) + string(r[1:])
	}
	return strings.Join(parts, " ")
}

// parseSeatIdentity mirrors parseSeatIdentity in web/common.js (v4.0.4 seat fallback).
func parseSeatIdentity(seat string) *seatIdentity {
	raw := strings.TrimSpace(seat)
	if raw == "" {
		return nil
	}
	m := seatPrefixRe.FindStringSubmatch(raw)
	if m == nil {
		return nil
	}
	code := strings.ToUpper(m[1])
	mfg, knownMfg := seatMfgCodes[code]
	rest := m[2]
	sm := seatMarkerRe.FindStringSubmatch(rest)
	if sm == nil {
		sm = seatCockpitRe.FindStringSubmatch(rest)
	}
	if sm == nil && !knownMfg {
		return nil
	}
	modelPart, tail := rest, ""
	if sm != nil {
		modelPart, tail = sm[1], sm[2]
	}
	modelPart = seatStripRe.ReplaceAllString(modelPart, "")
	var roleTokens []string
	for _, t := range strings.Split(tail, "_") {
		if t != "" && !allDigitsRe.MatchString(t) && !digits4Re.MatchString(t) {
			roleTokens = append(roleTokens, t)
		}
	}
	var modelTokens []string
	for _, t := range strings.Split(modelPart, "_") {
		if t != "" && !digits4Re.MatchString(t) {
			modelTokens = append(modelTokens, prettyToken(t))
		}
	}
	if len(modelTokens) == 0 {
		return nil
	}
	if !knownMfg {
		mfg = prettyToken(code)
	}
	idStr := strings.ToUpper(code + "_" + modelPart)
	return &seatIdentity{
		FullName: mfg + " " + strings.Join(modelTokens, " "),
		Role:     roleLabel(strings.Join(roleTokens, " ")),
		IsGround: groundHintRe.MatchString(idStr) || code == "TMBL",
	}
}

func seatIdentityFor(a *ActorOut) *seatIdentity {
	if a == nil || a.Seat == "" {
		return nil
	}
	if a.Locomotion != "" && a.Locomotion != "SEATED" {
		return nil
	}
	return parseSeatIdentity(a.Seat)
}

func actorSeated(a *ActorOut) bool {
	if a == nil {
		return false
	}
	return a.Locomotion == "SEATED" || (a.Locomotion == "" && a.Seat != "")
}

// resolveContext computes the shared context for a normalized snapshot.
func resolveContext(s *Snapshot) *ContextOut {
	a := s.Actor
	v := s.Vehicle
	c := &ContextOut{HasVehicleTelemetry: v != nil}
	if a != nil {
		c.Locomotion = a.Locomotion
		c.CrewRole = a.CrewRole
		c.OperatorMode = a.OperatorMode
		c.Seated = actorSeated(a)
		if c.Seated {
			if id := seatIdentityFor(a); id != nil && id.Role != "" {
				c.SeatRole = id.Role
			} else if a.CrewRole != "" {
				c.SeatRole = roleLabel(a.CrewRole)
			}
		}
	}
	if v != nil {
		c.VehicleName = v.Name
		if c.VehicleName == "" {
			c.VehicleName = v.ClassName
		}
	} else if c.Seated {
		if id := seatIdentityFor(a); id != nil {
			c.VehicleName = id.FullName
			c.VehicleFromSeat = true
		}
	}

	op := c.OperatorMode
	switch {
	case s.Game != nil && (s.Game.State == "FRONT_END" || s.Game.State == "LOADING"):
		c.Mode = "STANDBY"
	case s.Turret != nil || (a != nil && (a.CrewRole == "GUNNER" || op == "TURRET")):
		c.Mode = "TURRET"
	case a != nil && a.Locomotion == "EVA":
		c.Mode = "ON_FOOT"
	case v != nil:
		ground := v.Type == "GROUND" || v.Type == "GRAVLEV" || v.Type == "BOAT"
		if v.Type == "" {
			// Type unspecified: seat/class inference is allowed only then.
			ground = matchesGroundHint(v.ClassName) || matchesGroundHint(v.Name) || (a != nil && matchesGroundHint(a.Seat))
		}
		c.Ground = ground
		switch {
		case op == "MINING":
			c.Mode = "MINING"
		case op == "SALVAGE":
			c.Mode = "SALVAGE"
		case ground:
			c.Mode = "GROUND"
		default:
			c.Mode = "SPACESHIP"
		}
	case c.Seated:
		id := seatIdentityFor(a)
		switch {
		case op == "MINING":
			c.Mode = "MINING"
			c.Ground = id != nil && id.IsGround
		case op == "SALVAGE":
			c.Mode = "SALVAGE"
		case (id != nil && id.IsGround) || matchesGroundHint(a.Seat):
			c.Mode = "GROUND"
			c.Ground = true
		default:
			// Seated crew / passenger / pilot without a vehicle frame: SEATED, not ON_FOOT.
			c.Mode = "SEATED"
		}
	default:
		c.Mode = "ON_FOOT"
	}
	return c
}

func derive(s *Snapshot) {
	if s.Vehicle != nil {
		// Ground classification only when the game left the type unspecified.
		// An explicit SPACESHIP type reported by the game is never overridden.
		if s.Vehicle.Type == "" &&
			(matchesGroundHint(s.Vehicle.ClassName) || matchesGroundHint(s.Vehicle.Name) ||
				(s.Actor != nil && matchesGroundHint(s.Actor.Seat))) {
			s.Vehicle.Type = "GROUND"
		}
	}
	s.InVehicle = s.Vehicle != nil
	inGame := s.Game == nil || s.Game.State == "IN_GAME" || s.Game.State == ""
	menu := s.Game != nil && s.Game.MenuOpen
	s.ShowChyron = inGame && !menu && (s.InVehicle || s.Actor != nil)

	sanitizeSnapshot(s)
	c := resolveContext(s)
	s.Context = c
	s.ResolvedMode = c.Mode
	if c.Mode == "STANDBY" {
		s.ShowChyron = false
	}
}

// ---------- non-finite float sanitization ----------

func badF(x float64) bool { return math.IsNaN(x) || math.IsInf(x, 0) }

// CIG SDK fields.toml masks altitude and radar_altitude >= 1,000,000 m as unavailable.
const unavailableAltitudeM = 1_000_000.0

func cleanAlt(p *float64) *float64 {
	if p == nil || badF(*p) || *p >= unavailableAltitudeM {
		return nil
	}
	return p
}

func cleanP(p *float64) *float64 {
	if p != nil && badF(*p) {
		return nil
	}
	return p
}

func cleanV(x float64) float64 {
	if badF(x) {
		return 0
	}
	return x
}

func cleanG(g *Gauge) *Gauge {
	if g == nil {
		return nil
	}
	if badF(g.Cur) || badF(g.Max) {
		return nil
	}
	return g
}

func cleanPF(x float64) *float64 {
	if badF(x) {
		return nil
	}
	return &x
}

// sanitizeSnapshot drops NaN/Inf values so JSON encoding never fails and the UI
// shows "—" (not reported) instead of a fabricated number.
func sanitizeSnapshot(s *Snapshot) {
	if s == nil {
		return
	}
	if g := s.Game; g != nil {
		g.FPS, g.FrameMs = cleanP(g.FPS), cleanP(g.FrameMs)
		g.MainThreadMs, g.RenderThreadMs, g.GpuMs = cleanP(g.MainThreadMs), cleanP(g.RenderThreadMs), cleanP(g.GpuMs)
		g.PingMs, g.PacketLoss, g.ServerFps = cleanP(g.PingMs), cleanP(g.PacketLoss), cleanP(g.ServerFps)
	}
	if a := s.Actor; a != nil {
		if vt := a.Vitals; vt != nil {
			vt.Health, vt.Oxygen = cleanG(vt.Health), cleanG(vt.Oxygen)
			vt.Hunger, vt.Thirst = cleanG(vt.Hunger), cleanG(vt.Thirst)
			vt.TempC, vt.TempMaxC = cleanP(vt.TempC), cleanP(vt.TempMaxC)
			vt.HeartRate, vt.Gravity, vt.Pressure = cleanP(vt.HeartRate), cleanP(vt.Gravity), cleanP(vt.Pressure)
		}
		if e := a.Environment; e != nil {
			e.ExtTempC, e.Radiation = cleanP(e.ExtTempC), cleanP(e.Radiation)
		}
	}
	if v := s.Vehicle; v != nil {
		v.Hull, v.ShieldLevel = cleanP(v.Hull), cleanP(v.ShieldLevel)
		v.H2, v.QTFuel = cleanP(v.H2), cleanP(v.QTFuel)
		v.Speed, v.Altitude, v.RadarAlt, v.VSI = cleanP(v.Speed), cleanAlt(v.Altitude), cleanAlt(v.RadarAlt), cleanP(v.VSI)
		v.AtmoDensity, v.Heading = cleanP(v.AtmoDensity), cleanP(v.Heading)
		v.G, v.GPeak = cleanP(v.G), cleanP(v.GPeak)
		v.BoostOutput, v.BoostReserve = cleanP(v.BoostOutput), cleanP(v.BoostReserve)
		for i, f := range v.ShieldFaces {
			v.ShieldFaces[i] = cleanP(f)
		}
		if q := v.Quantum; q != nil {
			q.Spool, q.Calib = cleanV(q.Spool), cleanV(q.Calib)
			q.ETA, q.RemainKm = cleanP(q.ETA), cleanP(q.RemainKm)
		}
	}
	if ff := s.ForceFeedback; ff != nil {
		ff.Gunfire, ff.StickShaker = cleanV(ff.Gunfire), cleanV(ff.StickShaker)
	}
}
