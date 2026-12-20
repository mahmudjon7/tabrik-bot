package main

import (
	"net/url"
	"regexp"
	"strings"
)

// Xaritadagi joy qoidalari web/src/legacy/lib/coords.ts bilan bir xil: odam belgilamagan taxminiy joy saqlanmaydi.
const coordNum = `-?\d{1,3}\.\d+`

var (
	exactPointRe = regexp.MustCompile(`[?&]pt=` + coordNum + `,\s*` + coordNum +
		`|(?:whatshere|poi)\[point\]=` + coordNum + `,\s*` + coordNum +
		`|!3d` + coordNum + `!4d` + coordNum +
		`|[?&](?:q|query|destination|daddr)=(?:loc:)?` + coordNum + `,[\s+]*` + coordNum +
		`|/maps/(?:search|place)/` + coordNum + `,[\s+]*` + coordNum)
	mapHostRe   = regexp.MustCompile(`(?i)(^|\.)(google|yandex)\.[a-z.]+$`)
	placeIDRe   = regexp.MustCompile(`(?i)[?&](ftid|cid|oid|poi\[uri\])=`)
	placePathRe = regexp.MustCompile(`/(place|org|-)/.`)
)

// cleanMapURL: aniq joy havolasi o'zi qaytadi, shahar nomi yoki matnli qidiruv bo'lsa bo'sh satr.
func cleanMapURL(s string) string {
	s = strings.TrimSpace(s)
	u, err := url.Parse(s)
	if err != nil || !webURLRe.MatchString(s) {
		return ""
	}
	full := s
	if d, err := url.PathUnescape(s); err == nil {
		full = d
	}
	if exactPointRe.MatchString(full) || !mapHostRe.MatchString(u.Hostname()) || placeIDRe.MatchString(full) || placePathRe.MatchString(u.Path) {
		return s
	}
	return ""
}
